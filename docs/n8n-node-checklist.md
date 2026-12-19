# n8n community node checklist

The full list of what n8n asks of a community node that is meant to be verified (listed in the nodes panel on every n8n, including Cloud). Built on 2026-12-02 from n8n's current docs and the current linter, both copied into `docs/n8n/`. Copied 2026-12-05 from `otaku-solutions/n8n-nodes-fluentcommunity`; every node package of Chowderr's is checked against this list before a pull request is merged and again before submission.

How to use it:

- **Source** names the page in `docs/n8n/pages/` (or the lint rule in `docs/n8n/lint-rules/`) the item comes from. "Ours" marks a rule we add on top of n8n's.
- **Check** says how the item is enforced: `lint` (fails `npm run lint`), `lint-warn` (warning, still has to be fixed), `test` (a vitest test in `test/`), `scan` (`npx @n8n/scan-community-package`), or `review` (a person checks it; tick it in the PR).
- Status in this repo is in the last column. ✅ done, ⬜ not yet, ➖ does not apply. Each PR in the build stack ticks the items it completes.

Versions this list was checked against: `@n8n/node-cli` 1.4.1, `@n8n/eslint-plugin-community-nodes` 1.4.1, `n8n-workflow` 3.4.1, n8n stable 2.49.9 (n8n 3.x is in release candidate). Minimum n8n for this package: **2.46.1**.

---

## A. Toolchain and project setup

| # | Requirement | Source | Check | NCA Toolkit |
|---|---|---|---|---|
| A1 | Project created with the `n8n-node` CLI (`npm create @n8n/node@latest`), and built, linted, run and released only through it (`npm run build`, `lint`, `lint:fix`, `dev`, `release`). Never call `tsc`, `eslint` or `npm publish` directly. | using-the-n8n-node-tool, verification-guidelines, submit-community-nodes | review | ✅ CLI 1.4.1 scripts; release from CI (publish.yml) |
| A2 | Node.js 24 or later for development (the docs' minimum). CI uses `lts/*`. | set-up-your-development-environment | review | ✅ CI uses lts/*; dev needs Node 24 |
| A3 | `eslint.config.mjs` is byte-for-byte the CLI template. Never edit it. `n8n.strict: true` makes `n8n-node lint` fail on any change. | test-your-node_node-linter, lint `n8n-object-validation` | lint | ✅ lint passes (foundation PR) |
| A4 | `n8n.strict: true` stays on and `n8n-node cloud-support` stays enabled. Never run `cloud-support disable`, even when lint suggests it. | using-the-n8n-node-tool, ours | lint | ✅ lint passes (foundation PR) |
| A5 | Template files kept in step with the CLI: `AGENTS.md`, `.agents/*.md`, `.github/workflows/{ci,publish}.yml`, `.github/dependabot.yml`, `.vscode/*`, `.prettierrc.js`. Compare with `npm pack @n8n/node-cli` after each CLI release. | ours | review | ✅ copied from the 1.4.1 template (foundation PR) |
| A6 | `@n8n/node-cli` is a devDependency at 0.23.0 or later (provenance support). Template pins it as `"*"`; the lockfile pins the real version. | submit-community-nodes | review | ✅ "*" in package.json, 1.4.1 in the lockfile |
| A7 | `eslint` stays the exact 9.x devDependency the template ships (9.32.0). | ours (template) | review | ✅ 9.32.0 |
| A8 | Lint exceptions only for a real reason, one line at a time, with the reason in a comment. | test-your-node_node-linter | review | ✅ no eslint-disable lines |
| A9 | Recommended editor setup: VS Code with ESLint, EditorConfig and Prettier. | set-up-your-development-environment | review | ✅ .vscode/ from the template |
| A10 | `npm run lint` runs three rule sets, all must pass: `@n8n/eslint-plugin-community-nodes` (53 rules, `lint-rules/README.md`), `eslint-plugin-n8n-nodes-base` 2.0.0 (132 rules for package.json, credentials and nodes, `lint-rules/n8n-nodes-base-rules.md`), and typescript-eslint recommended plus `no-console`. | node-linter, node-cli `configs/eslint.js` | lint | ✅ lint passes (foundation PR) |

## B. package.json

| # | Requirement | Source | Check | NCA Toolkit |
|---|---|---|---|---|
| B1 | Name is `n8n-nodes-<name>` or `@<scope>/n8n-nodes-<name>`. | submit-community-nodes, lint `package-name-convention` | lint | ✅ lint passes (foundation PR) |
| B2 | `keywords` includes `n8n-community-node-package`. | submit-community-nodes | scan, review | ✅ |
| B3 | Every node and credential is registered under `n8n.nodes` / `n8n.credentials` with `dist/` paths, `n8nNodesApiVersion: 1`. | submit-community-nodes, lint `n8n-object-validation`, `node-registration-complete` | lint | ✅ lint passes (foundation PR) |
| B4 | Each registered file exports a class named after the file. | lint `class-name-matches-filename` | lint | ✅ lint passes (foundation PR) |
| B5 | No runtime `dependencies`. | verification-guidelines, lint `no-runtime-dependencies` | lint | ✅ lint passes (foundation PR) |
| B6 | `peerDependencies` holds only `"n8n-workflow": "*"` (plus `@n8n/ai-node-sdk` for AI nodes). | lint `valid-peer-dependencies` | lint | ✅ lint passes (foundation PR) |
| B7 | No `overrides` field. | lint `no-overrides-field` | lint | ✅ lint passes (foundation PR) |
| B8 | No lifecycle scripts (`prepare`, `preinstall`, `postinstall` and so on). `prepublishOnly: n8n-node prerelease` from the template is allowed. | lint `no-forbidden-lifecycle-scripts` | lint | ✅ lint passes (foundation PR) |
| B9 | No unresolved template placeholders. | lint `no-template-placeholders` | lint | ✅ lint passes (foundation PR) |
| B10 | Non-empty `description`, valid `version`, `author` with name and email, `homepage` URL, non-empty `files` (`["dist"]`). | lint `valid-description`, `require-version`, `valid-author`, `require-homepage`, `require-files-array` | lint | ✅ lint passes (foundation PR) |
| B11 | `license` is `MIT`. | verification-guidelines | review | ✅ MIT |
| B12 | `repository.url` is the public GitHub repo, and the npm author matches the repo owner. | verification-guidelines | review | ✅ repo public, npm repository matches, author Tylan Miller (npm maintainer chowderr) |

## C. Node description (base file)

| # | Requirement | Source | Check | NCA Toolkit |
|---|---|---|---|---|
| C1 | Declarative style for the action node. Programmatic only for triggers, non-REST APIs, heavy transforms or feature-based versioning, and the reason is written down. | choose-a-node-building-style, code-standards | review | ✅ declarative |
| C2 | One third-party service per package; at most one action node plus one trigger node for that service. Not a duplicate of an existing node. Not a logic or flow-control node. | verification-guidelines | review | ✅ one action node, no trigger (the toolkit calls a webhook) |
| C3 | `displayName` in Title Case, no "Node" in it. Trigger display name ends in " Trigger". | node-ui-design, lint `trigger-node-conventions` | lint, review | ✅ NCA Toolkit |
| C4 | `icon` set, `file:` protocol, file exists, square SVG (or 60×60 PNG). Light and dark variants, each readable on its background. No Font Awesome and no `defaults.color` (removed in n8n 3.0). | standard-parameters, node-ui-design, troubleshooting, lint `icon-validation`, `icon-prefer-themed-variants`, `icon-contrast` | lint, lint-warn | ✅ light and dark SVGs via file: |
| C5 | `subtitle` set from the main parameters, e.g. `={{$parameter["operation"] + ": " + $parameter["resource"]}}`. | node-ui-design, lint `require-node-description-fields` | lint | ✅ lint passes (foundation PR) |
| C6 | `inputs`/`outputs` use `NodeConnectionTypes`, never string literals or type-erasing casts. | standard-parameters, lint `node-connection-type-literal`, `no-unsafe-connection-type-cast` | lint | ✅ lint passes (foundation PR) |
| C7 | `requestDefaults.baseURL` set. Every path segment that comes from a parameter is wrapped in `toPathSegment()` (n8n 2.46.1+). Query values go through `routing.send` with `type: 'query'`, never into the URL. | standard-parameters, `.agents/nodes-declarative.md` | test | ✅ baseURL from the credential; no parameter goes into a path |
| C8 | Action nodes set `usableAsTool: true` (false only for binary-heavy nodes). Triggers never set it. | lint `node-usable-as-tool`, `.agents/nodes.md` | lint | ✅ lint passes (foundation PR) |
| C9 | Exactly one credential per node. Credentials referenced exist in this package. | lint `single-credential-per-node`, `valid-credential-references`, `no-credential-reuse` | lint | ✅ lint passes (foundation PR) |
| C10 | `version` set; changes after release use light versioning (`version: [1, 1.1]` + `@version` in `displayOptions`). Declarative nodes never use full versioning. | versioning, `.agents/versioning.md` | review | ✅ version [1, 1.1, 1.2], Simplify default by @version (AI PR); 1.2 moves optional fields into collections (review PR, test/versions.test.ts) |
| C11 | Codex file `<Name>.node.json` next to the base file: `node` is `<package-name>.<node name>`, `nodeVersion` matches, `codexVersion: "1.0"`, `categories` only from the fixed list (Data & Storage, Finance & Accounting, Marketing & Content, Productivity, Miscellaneous, Sales, Development, Analytics, Communication, Utility), `resources` links to the docs. Never `trigger` or `output` as a category. | codex-files, `.agents/nodes.md`, lint `valid-node-categories` | lint, test | ✅ nodeVersion 1.2, Marketing & Content + Utility |
| C12 | No `builderHint` text with `={{…}}` or connection-type strings. | lint `no-builder-hint-leakage` | lint | ➖ none used |

## D. Resources, operations and parameters

| # | Requirement | Source | Check | NCA Toolkit |
|---|---|---|---|---|
| D1 | First field `Resource` (`name: 'resource'`), second `Operation` (`name: 'operation'`), both `noDataExpression: true`. More than 5 operations means they must be grouped under resources. | node-ui-design, standard-parameters, code-standards, lint `resource-operation-pattern` | lint, test | ✅ |
| D2 | Every operation has `name` (Title Case, without the resource when the object is the resource), `value`, `action` (sentence case, includes the resource, no articles) and `description` (sentence case, reworded, more detail than the name). | ux-guidelines, lint `operation-name-repeats-resource`, `resource-operation-pattern` | lint, test | ✅ lint passes |
| D3 | Standard vocabulary: Create, Create or Update (upsert, always a separate operation), Delete, Get, Get Many, Update; Clear, Insert, Append where they fit. `getAll` action starts with "Get many", `upsert` with "Create or update". Descriptions follow the vocabulary templates (e.g. "Create a new contact or update an existing one (upsert)"). | ux-guidelines, node-ui-design, lint `operation-standard-action` | lint-warn, test | ✅ Get Many, Delete, Get where they fit; most operations are actions with their own verbs |
| D4 | Aim for full CRUD per resource where the API allows it. | ux-guidelines | review | ➖ a processing API: jobs, not records |
| D5 | When the object is inside the resource, name it ("Get Notes", "Add Tags"). | ux-guidelines | review | ✅ |
| D6 | Single-record pickers use a Resource Locator, default mode `list` (with a searchable `listSearch` method), plus an ID mode (and URL mode if the service has record URLs). Accept extra input gracefully (a full URL, an email). | ux-guidelines, node-ui-design, node-ui-elements | test, review | ➖ inputs are file links and storage keys; no record lists to pick from |
| D7 | Reuse one internal name per concept across operations (`contactId`, `tagId`, …), shown with `displayOptions` so only one is visible at a time. | code-standards | review | ✅ mediaUrl, videoUrl, webhookUrl, customJobId shared |
| D8 | Required fields shown up front, most important first, broad to narrow. Optional fields under an "Additional Fields" / "Update Fields" collection, alphabetical, with defaults stated in the description. | node-ui-design, standard-parameters | test, review | ✅ required links first, the rest under Options; from 1.2 no optional field at the top level (Job Options + per-operation Options, n8n review 2026-12-08) |
| D9 | No optional top-level JSON fields; use typed parameters in a collection. JSON inputs accept both typed JSON and an expression. | lint `open-ended-node-fields`, node-ui-design | lint-warn | ✅ lint passes (foundation PR) |
| D10 | Get Many has `Return All` (boolean) and `Limit` (shown when Return All is off, `maxResults`), handles pagination, and outputs one item per record. Sorting, if offered, sits in its own collection below "Options". | `.agents/nodes.md`, ux-guidelines | test | ✅ Storage Get Many (storage PR) |
| D11 | Responses with more than 10 fields get `Simplify` (boolean), description exactly "Whether to return a simplified version of the response instead of the raw data", at most 10 fields, most used first, flattened. | ux-guidelines, node-ui-design | test | ✅ Simplify returns the toolkit result (AI PR) |
| D12 | AI tools (`usableAsTool`) with large outputs: an `Output` option (Simplified, Raw, Selected fields, always including the ID) is recommended. | ux-guidelines | review | ➖ Simplify covers it; results are small |
| D13 | Delete returns a single item `{ "deleted": true }`. | ux-guidelines | test | ➖ Storage Delete keeps the toolkit answer: it reports each of up to 1,000 keys, and a single deleted:true would hide partial failures |
| D14 | Dates accept any ISO 8601 string and are converted to the format the service needs. | node-ui-design | test | ➖ no date fields |
| D15 | Boolean operators: offer all-AND or all-OR choices, not mixed. | node-ui-design | review | ➖ |
| D16 | Binary fields are named "Input Data Field Name" / "Output Data Field Name". | node-ui-design | review | ➖ no binary fields; files go by link |
| D17 | Trigger event parameter is named "Trigger On" with no tooltip. | node-ui-design | test | ➖ no trigger |
| D18 | Validate input before sending where possible (email format, required IDs). | node-ui-design | test | ✅ field limits and enums in the UI; the toolkit schema checks the rest |

## E. Copy (all user-visible text)

| # | Requirement | Source | Check | NCA Toolkit |
|---|---|---|---|---|
| E1 | Title Case: node name, parameter display names, dropdown option names, subtitle. Sentence case: actions, descriptions, tooltips, hints, option descriptions. | ux-guidelines, node-ui-design | test | ✅ lint passes |
| E2 | Tooltips and info boxes: no full stop for one sentence, full stops when more than one. | node-ui-design | review | ✅ |
| E3 | Booleans start with "Whether". | ux-guidelines | test | ✅ lint passes |
| E4 | Placeholders start with "e.g." and use n8n's sample values (`e.g. nathan@example.com`, `e.g. Nathan`, `e.g. Smith`). | ux-guidelines | test | ✅ e.g. placeholders |
| E5 | Refer to other parameters in 'single quotes'. | ux-guidelines | review | ✅ |
| E6 | The service's UI terms, not API terms ("Contact", not "Subscriber"; "Automation", not "Funnel"). No jargon ("field", not "key"). One term per concept. | ux-guidelines, node-ui-design | review | ✅ the fork docs terms |
| E7 | ID pickers without a Resource Locator are named "<Record> Name or ID" with the tooltip "Choose from the list, or specify an ID using an expression". | node-ui-design | review | ➖ |
| E8 | Hints are at most 120 characters; longer text goes in the description. | lint `hint-max-length` | lint-warn | ✅ lint passes (foundation PR) |
| E9 | No emoji in option names. | lint `no-emoji-in-options` | lint | ✅ lint passes (foundation PR) |
| E10 | Dropdown options sorted alphabetically, default is the most used option, use "All" not "*". | node-ui-design | test | ✅ lint passes |
| E11 | Info boxes (`notice`) only for essential information. | node-ui-design | review | ➖ no notices |
| E12 | English only: UI, errors, README. | verification-guidelines | review | ✅ |

## F. Credentials

| # | Requirement | Source | Check | NCA Toolkit |
|---|---|---|---|---|
| F1 | `name` matches what the node references; `displayName` in Title Case. | troubleshooting, credentials-files | lint | ✅ lint passes (foundation PR) |
| F2 | `icon` set (file exists, `file:` protocol). | lint `cred-class-field-icon-missing`, `icon-validation` | lint | ✅ lint passes (foundation PR) |
| F3 | `documentationUrl` is a valid URL (points at the README's credential section). | lint `credential-documentation-url` | lint | ✅ lint passes (foundation PR) |
| F4 | Secrets are password fields; non-secret fields are not. | ux-guidelines, lint `credential-password-field`, `credential-unnecessary-password` | lint | ✅ lint passes (foundation PR) |
| F5 | A `test` request against a cheap endpoint the lowest permission level can call. | credentials-files, lint `credential-test-required` | lint | ✅ lint passes (foundation PR) |
| F6 | Authentication added only by the credential's `authenticate` (generic or a function), never by node code. No `httpRequest` in a function that also calls `getCredentials()`. | credentials-files, code-standards, lint `no-http-request-with-manual-auth` | lint, test | ✅ credential authenticate only |
| F7 | Offer OAuth2 when the service has it. OAuth2 classes have `OAuth2` in class name, `name` and `displayName`, and extend `oAuth2Api`. | ux-guidelines, lint `cred-class-oauth2-naming` | lint, review | ➖ the toolkit has API keys only |
| F8 | No hard-coded secrets anywhere in source. | lint `no-hardcoded-secrets` | lint | ✅ lint passes (foundation PR) |

## G. Code, requests and errors

| # | Requirement | Source | Check | NCA Toolkit |
|---|---|---|---|---|
| G1 | TypeScript, proper types, no `any`. | code-standards, AGENTS.md | lint | ✅ lint passes (foundation PR) |
| G2 | HTTP only through declarative routing or `this.helpers.httpRequestWithAuthentication`. No vendor SDK, no axios/fetch. Imports only from `n8n-workflow`, `lodash`, `moment`, `p-limit`, `luxon`, `zod`, `crypto` or relative paths. | code-standards, http-request-helpers, lint `no-restricted-imports` | lint | ✅ lint passes (foundation PR) |
| G3 | No environment variables or file system: no `process`, `fs`, `__dirname`, `__filename`, `global(This)`, timers (`setTimeout` etc.; use `sleep`/`sleepWithAbort` from `n8n-workflow`). | verification-guidelines, lint `no-restricted-globals` | lint | ✅ lint passes (foundation PR) |
| G4 | No `eval`, `Function` constructor or `child_process`. No MCP protocol clients. | lint `no-dangerous-functions`, `no-mcp-protocol-client` | lint | ✅ lint passes (foundation PR) |
| G5 | No deprecated `n8n-workflow` functions (e.g. `this.helpers.request`). | http-request-helpers, lint `no-deprecated-workflow-functions` | lint | ✅ lint passes (foundation PR) |
| G6 | Never mutate `this.getInputData()`; clone first. | code-standards | review | ➖ declarative, no execute() |
| G7 | Programmatic code sets `pairedItem` on every returned item. | item-linking, lint `missing-paired-item` | lint, test | ➖ declarative |
| G8 | Caught errors are wrapped in `NodeApiError` (API) or `NodeOperationError` (validation/config), with `itemIndex`. Raw errors are not re-thrown. | error-handling, lint `require-node-api-error` | lint, test | ✅ n8n routing wraps API errors in NodeApiError |
| G9 | Error message says what happened, names the parameter's display name and `[item N]`; description says how to fix it. Neither uses "error", "problem", "failure" or "mistake". Only the main message in the red title, the rest in details. | ux-guidelines, node-ui-design | test | ✅ the toolkit message is the description (checked live) |
| G10 | Declare a failure cause only when the response proves it: `credential-invalid` (401), `rate-limited` (429), `configuration-invalid` (route/record no longer exists or not allowed), `temporarily-unavailable` (5xx). Node states the cause, never what to do. Needs n8n 3.37 to take effect; older versions ignore it. | error-handling | test | ➖ no custom error mapper |
| G11 | `continueOnFail()` honoured in programmatic loops. | programmatic-style-execute-method, error-handling | test | ➖ declarative |
| G12 | Webhook triggers implement `checkExists`, `create`, `delete`, and never swallow errors in them. | lint `webhook-lifecycle-complete`, `no-silent-error-swallowing` | lint | ➖ no trigger |
| G13 | No leftover backup, editor or test files under `nodes/` or `credentials/`. Tests live in top-level `test/`. | lint `no-dead-files`, ours | lint | ✅ lint passes (foundation PR) |

## H. Testing

| # | Requirement | Source | Check | NCA Toolkit |
|---|---|---|---|---|
| H1 | `npm run lint` clean, including warnings. | test-your-node_node-linter, AGENTS.md | lint | ✅ lint passes (foundation PR) |
| H2 | `npm run build` clean. | using-the-n8n-node-tool | CI | ✅ |
| H3 | Node runs in a real n8n with `npm run dev` (container from n8n 3.0; Docker or Podman, or `--external-n8n`). Restart `dev` after changing a description. | run-your-node-locally, troubleshooting | review | ✅ hosted test n8n 2.50.6: node loads (versions 1 and 1.1), credential test passes, AI Agent used two tools (AI PR) |
| H4 | `npx @n8n/scan-community-package n8n-nodes-<name>` passes (runs against the published npm package). | verification-guidelines | scan | ⬜ after 0.2.0 is on npm |
| H5 | Unit tests (ours): every operation's method, URL, query and body keys match the vendor OpenAPI; every custom preSend/postReceive/pagination/listSearch/poll function; the error mapper per status. | ours | test | ✅ 237 tests |
| H6 | End-to-end (ours): the built node executed by n8n's own routing engine against a mock plugin server. | ours | review | ✅ RoutingNode harness against the fork schemas and live toolkit (each feature PR) |

## I. Documentation

| # | Requirement | Source | Check | NCA Toolkit |
|---|---|---|---|---|
| I1 | README with: what the node does, install steps, the operations list, credential setup (all auth details), compatibility (minimum n8n version), usage examples / example workflows, links to the service's API docs. | verification-guidelines, submit-community-nodes | review | ✅ README (release PR) |
| I2 | CHANGELOG.md updated whenever the version changes (the release command writes it). | AGENTS.md | review | ✅ CHANGELOG 0.2.0 |
| I3 | The codex `resources` and credential `documentationUrl` point at real pages. | codex-files | test | ✅ README #credentials anchor, fork docs |

## J. Publishing and submission

| # | Requirement | Source | Check | NCA Toolkit |
|---|---|---|---|---|
| J1 | Published only from GitHub Actions (`publish.yml` from the template) with an npm provenance statement. Release by running `npm run release` locally on main (bumps, tags, pushes); the tag runs the workflow. Never `npm publish` from a laptop. Required for every community node since 2026-05-01. | verification-guidelines, submit-community-nodes, using-the-n8n-node-tool | review | ✅ publish.yml stages on merge to master with provenance |
| J2 | npm Trusted Publishing set up for the package (owner, repo, workflow file `publish.yml`), or an `NPM_TOKEN` granular token as fallback. | submit-community-nodes | review | ⬜ Trusted Publishing on npmjs.com, before the first CI release |
| J3 | Repo public, URL matches npm `repository`, npm author matches the repo owner, link works. | verification-guidelines | review | ✅ |
| J4 | Submitted through the Creator Portal (https://creators.n8n.io/nodes). Review takes up to four weeks. n8n can reject nodes that compete with its paid features. | submit-community-nodes | review | ⬜ after the release |

## K. NCA Toolkit rules (ours)

| # | Requirement | Source | Check | NCA Toolkit |
|---|---|---|---|---|
| K1 | 0.1.8 workflows keep working: node, credential, operation and parameter names unchanged. | `.claude/rules/compatibility.md` | test | ✅ compatibility test against the 0.1.8 snapshot |
| K2 | Every operation matches the fork's schema: no key the schema does not list, empty optional fields left out. | `.claude/rules/vendor-docs-first.md` | test | ✅ operations test and harness |
| K3 | Webhook URL and Custom Job ID offered on every queued operation. | `docs/research/nca-toolkit-api.md` §3 | test | ✅ shown on every queued operation, hidden on storage, health and catalogs |

---

---

The checklist is shared by every WPManageNinja node package; the copy in `otaku-solutions/n8n-nodes-fluentcrm` also lists what changed in n8n's docs and tools since October 2026. A change to a requirement goes into both copies.
