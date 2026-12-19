---
role: plan
created: 2026-12-19
last_updated: 2026-12-19
status: open
---

# Repo setup (E01)

Plan for the repo skeleton. Nothing here is built yet. The plan is executed through the E01 tickets in [tickets.md](../tickets.md). The toolchain choices themselves are in [tooling](../v1/delivery/tooling.md), [hosting](../v1/delivery/hosting.md) and [testing](../v1/delivery/testing.md).

## Goal

A green skeleton: a "hello" Svelte page at `/bhram/` with every make target, hook, CI job and the Pages deploy working, so every later ticket starts from working checks.

## Decisions

- The v1 spec files are `role: truth` and are edited in place. The document rules are in [docs/README.md](../README.md).
- Tickets use the prefix `BH-`. One epic per build-order step, plus E01 and E11. No phase files.
- `.claude/` is tracked: shared settings, launch config and two project skills. `settings.local.json` is gitignored.
- Mockups are static HTML and CSS in `docs/mockups/`, built after E06 and before E07. Their `tokens.css` is promoted to the real `ui/` token file.
- The skeleton is scaffolded in a later session, after this plan and the E01 tickets are agreed. Commits and pushes are done by the owner.

## Toolchain calls

| Area | Choice |
| --- | --- |
| Package manager | pnpm, `packageManager` pinned, `pnpm-lock.yaml`, `.npmrc` with `save-exact=true` |
| Node | `.nvmrc` with Node 24, read by CI; scripts run as TypeScript directly |
| Dependency versions | Exact, equal to the lockfile; bumped only in a deliberate PR; no automated bump PRs |
| Hooks | Lefthook calls make targets, so hooks use the project-installed tools |
| Secrets | gitleaks in pre-commit and in CI |
| Shaders | `vite-plugin-glsl` for `#include`; `glslangValidator` for GLSL ES 3.00 validation |
| Service worker build | `vite-plugin-pwa` in `injectManifest` mode with Workbox modules |
| Dead code and cycles | `knip` and `madge` in `make check` |
| Local HTTPS | `mkcert`, created by `make setup`, listed as a README prerequisite |
| Release | `git-cliff` generates the changelog from Conventional Commits |
| Actions | Pinned by commit SHA |

## CI and hooks

- `make check` is everything CI runs: lock check, format check, lint, typecheck, shaders, knip, madge, unit and component tests, build, size.
- CI runs `make check`, then the Playwright suites in three engines, visual regression, flash analysis and axe.
- Deploy is a separate job that runs only on `main`, after every check passes, with GitHub's official Pages actions.
- Hooks stages and times are in [tooling](../v1/delivery/tooling.md).
- `main` is protected by a ruleset: pull request required, checks required, no force push. The owner can bypass it.

## Layout additions to the spec

- `e2e/`: Playwright tests.
- `public/`: manifest, icons, static files.
- `.github/`: workflows and the PR template.
- Unit tests sit next to the code they test.

## Root files

- `LICENSE` (AGPL-3.0), `README.md` (prerequisites: Node, pnpm, mkcert, glslang), `AGENTS.md`, `CLAUDE.md`.
- `AGENTS.md` only links to the README and docs. `CLAUDE.md` contains only `@AGENTS.md`.
- `.editorconfig`, `.gitignore`, `.nvmrc`, `.npmrc`, `lefthook.yml`.

## `.claude/`

The exact file contents are shown to the owner and approved before anything is written (ticket BH-015).

- `settings.json`: allow the make targets, deny reading `.env*`.
- `launch.json`: runs `make dev`.
- Skill `new-scene`: runs `make new-scene`, then checks the scene against the engine and safety specs.
- Skill `safety-review`: reviews a scene against [Safety and wellbeing](../v1/product/safety.md) and runs the flash analysis.

## Docs to write

- `docs/conventions.md`: repo rules (BH-013).
- Rollback checklist with the service-worker kill switch, manual PWA checklist, comfort-test script, soak procedure (BH-019).
- `docs/mockups.md`: the mockup spec, written when E11 starts.

## Rejected alternatives

- npm and `package-lock.json`: the spec chose pnpm.
- The `pre-commit` framework: its mirrored Prettier can differ from the installed one (windshield-fe FE-002).
- Tracking no `.claude` files: loses the shared permissions and the two skills.
- Mockups before any scaffolding: the panel and accent need a real scene behind them to judge.
