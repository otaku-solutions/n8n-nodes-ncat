@AGENTS.md

# n8n-nodes-ncat — project rules

## What this is

- n8n community node for the No-Code Architects Toolkit API (self-hosted video, audio, image and storage processing). It follows **Chowderr's fork**, https://github.com/hamchowderr/no-code-architects-toolkit, not the upstream toolkit. Package `n8n-nodes-ncat`, repo `otaku-solutions/n8n-nodes-ncat` (default branch `master`), MIT.
- 0.1.8 is on npm and in use: see `.claude/rules/compatibility.md`.
- Target: verified community node, installable on n8n Cloud.
- Shape: one action node (`nodes/NcaToolkit`, declarative), one credential (`credentials/NcaToolkitApi.credentials.ts`, API key + base URL). No trigger: the toolkit calls a `webhook_url` the user gives it, which n8n's own Webhook node receives.
- Same toolchain and standards as the WPManageNinja nodes (template: `otaku-solutions/n8n-nodes-fluentcrm`).

## Read first

- `AGENTS.md` and `.agents/*.md`: n8n's own guidance on nodes, credentials, properties and versioning. Not repeated here; do not edit them.
- `.claude/rules/*.md`: toolkit API facts, 0.1.8 compatibility, fork docs first, node UX, credentials and secrets, the build/lint/test gate, release and publish, branching.
- `docs/research/nca-toolkit-api.md`: the build contract (connection, envelope, sync/async, errors, gotchas, endpoint inventory with node coverage). `docs/research/nca-toolkit-routes.json`: every route's JSON Schema from the fork.
- `docs/n8n-node-checklist.md`: every n8n requirement with its status here. `docs/n8n/`: n8n's node docs and lint rules, copied.

## Commands

`npm run dev` | `build` | `lint` | `lint:fix` | `test` | `release` (rules for each are in `.claude/rules/`).

## Work tracking

Beads (`bd`, prefix `ncat`, DoltHub remote `chowderr/ncat`). Start with `bd list --status in_progress`, then `bd ready`. Push beads with `bd dolt push` after every change. Epic `ncat-b0r`.
