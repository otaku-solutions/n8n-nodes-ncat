# Rebuilds nca-toolkit-routes.json from a clone of the fork:
#   python3 -I docs/research/extract-routes.py <fork-clone> > docs/research/nca-toolkit-routes.json
import ast, json, sys, os, glob
root = sys.argv[1]


def resolve(node, consts):
    """literal_eval, with names replaced by the module's literal constants."""
    class Sub(ast.NodeTransformer):
        def visit_Name(self, n):
            if n.id in consts:
                return ast.parse(repr(consts[n.id]), mode='eval').body
            return n
    return ast.literal_eval(Sub().visit(ast.parse(ast.unparse(node), mode='eval')).body)


def module_consts(path, seed=None):
    consts = dict(seed or {})
    tree = ast.parse(open(path).read())
    for n in tree.body:
        if isinstance(n, ast.Assign) and len(n.targets) == 1 and isinstance(n.targets[0], ast.Name):
            try: consts[n.targets[0].id] = resolve(n.value, consts)
            except Exception: pass
    return consts
out = []
for path in sorted(glob.glob(os.path.join(root, 'routes/v1/**/*.py'), recursive=True)):
    src = open(path).read()
    tree = ast.parse(src)
    consts = {}
    # Constants imported from the toolkit's own modules (such as WORDS_SCHEMA), so a schema that uses them still reads.
    for n in tree.body:
        if isinstance(n, ast.ImportFrom) and n.module:
            mod = os.path.join(root, *n.module.split('.')) + '.py'
            if os.path.exists(mod):
                wanted = {a.name for a in n.names}
                consts.update({k: v for k, v in module_consts(mod).items() if k in wanted})
    consts.update(module_consts(path, consts))
    for n in ast.walk(tree):
        if not isinstance(n, ast.FunctionDef): continue
        route = method = schema = None
        for d in n.decorator_list:
            if isinstance(d, ast.Call) and isinstance(d.func, ast.Attribute) and d.func.attr == 'route':
                a = d.args[0]
                if isinstance(a, ast.Constant): route = a.value
                elif isinstance(a, ast.Name): route = consts.get(a.id, a.id)
                elif isinstance(a, ast.BinOp):
                    l = consts.get(getattr(a.left,'id',None), '?'); r = a.right.value if isinstance(a.right, ast.Constant) else '?'
                    route = f"{l}{r}"
                for k in d.keywords:
                    if k.arg == 'methods': method = ast.literal_eval(k.value)
            if isinstance(d, ast.Call) and getattr(d.func, 'id', None) == 'validate_payload' and d.args:
                a = d.args[0]
                try: schema = resolve(a, consts)
                except Exception:
                    schema = consts.get(getattr(a,'id',None)) or ast.get_source_segment(src, a)[:3000]
        if route and route.startswith('/v1'):
            out.append({'path': route, 'method': (method or ['GET'])[0], 'file': os.path.relpath(path, root), 'schema': schema})
json.dump(out, sys.stdout, indent=1)
