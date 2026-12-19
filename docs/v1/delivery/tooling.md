---
role: truth
created: 2026-12-19
last_updated: 2026-12-19
---

# Build, tooling and repo structure

The Makefile is the single front door: you, the git hooks and CI all run the same make targets, and all real logic lives in `scripts/`.

## Toolchain

| Area | Decision |
| --- | --- |
| Build | Vite with the Svelte plugin, plain single-page app (no SvelteKit) |
| Language | TypeScript, strict mode |
| Shaders | `.glsl` files with `#include`, shared shader library (noise, palettes, distance-field ops, raymarch helpers), minified in production, validated in CI |
| Package manager | pnpm |
| Lint and format | ESLint with the Svelte plugin, plus Prettier |
| Size budget | Core (UI plus engine, no scenes) starts at 50 KB gzipped; keep it as low as possible; the build fails above the currently approved number |
| Scene playground | Dev-only page with live parameter sliders for every scene; never shipped |

## Repo layout

- `engine/`: framework-free core
- `scenes/<name>/`: one folder per scene with code, shaders and metadata
- `ui/`: Svelte shell
- `sw/`: service worker
- `shared/`: typed message protocol between UI and engine worker
- `scripts/`: all task logic; Bash for thin wrappers, TypeScript (run directly by current Node LTS) for real logic
- `Makefile`: the front door
- `docs/`: project documents

## Who calls what

- Makefile targets call `scripts/`.
- Lefthook and CI call make targets.
- `package.json` holds only what tools strictly need (e.g. installing hooks after `pnpm install`).

## Make targets

| Target | What it does |
| --- | --- |
| `make` / `make help` | List all targets (default) |
| `make setup` | Install dependencies, install hooks, create the local HTTPS certificate |
| `make dev` | Dev server |
| `make dev-lan` | Dev server over HTTPS on local Wi-Fi, for phone testing |
| `make playground` | Scene playground |
| `make new-scene NAME=x` | Scaffold a scene folder from templates |
| `make mockup-shots` | Screenshots of the current scene mockup for agent review. Defaults: 10 s at 2 fps, plus a contact sheet per scene. Optional: `FILE`, `SCENE`, `DURATION`, `FPS` |
| `make mockup-video` | 20 s videos of the current scene mockup for human review. Optional: `FILE`, `SCENE`, `DURATION` |
| `make format` / `make lint` / `make typecheck` / `make test` / `make test-unit` | Individual checks. `make test` includes the Chromium component test; `make test-unit` is the pre-push unit run |
| `make shaders` | Validate all shaders |
| `make build` | Production build |
| `make preview` | Serve the production build locally |
| `make size` | Check the currently approved core-size budget |
| `make check` | Everything CI runs |
| `make release` | Tag a version and generate the changelog from commits |
| `make clean` | Remove build outputs and caches |

There is no `make deploy`: deploys happen only in CI on pushes to main.

## Git hooks (Lefthook)

| Stage | Checks | Target time |
| --- | --- | --- |
| Pre-commit (staged files) | Prettier, ESLint, shader validation on changed `.glsl`, block secrets and large binaries | Under ~5 s |
| Commit message | Conventional Commits format | Instant |
| Pre-push | Type-check (TypeScript and Svelte), unit tests | Under ~1 min |
| CI | Full build, size budget, all of the above as the final gate | Any |
