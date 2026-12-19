---
role: plan
created: 2026-12-19
last_updated: 2026-12-19
status: open
---

# Tickets

One table holds every ticket of this repo. IDs start with `BH-`.

## Rules

- A ticket fits in one PR and is never spread over several. If it does not fit the word limits or one PR, split it.
- Story points are 1, 2, 3, 5 or 8. A ticket bigger than 8 is split.
- Word limits: summary up to 12 words, description up to 30, what's required up to 30.
- IDs are never reused. The next number is the highest in the table plus one, counting dropped tickets. Rows are never deleted. A dropped ticket keeps its row, with the reason in its description.
- Status is `backlog`, `in progress`, `done` or `dropped`. The status and `updated on` change in the same PR as the work.
- Dates are ISO. `depends on` lists ticket IDs separated by commas.
- `epic` is an epic ID from [plans/index.md](plans/index.md), or `none` for backlog work whose epic does not exist yet. The ID stays unchanged when the epic is set.
- Tickets are written for an epic only when it is next.
- A bug is a ticket in this table. End-to-end tests are tickets too.
- The acceptance criteria, files to touch and verify command are written when the epic starts and are not stored here.
- Past about 100 rows, done rows move to `tickets-archive.md`.
- A backlog ticket may be worked only if it depends on no unplanned work, touches no file that the next epic changes, and changes no behaviour that other work relies on.

## Tickets

| id | summary | description | what's required | epic | depends on | story points | created on | updated on | status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| BH-001 | Scaffold Vite, Svelte 5 and strict TypeScript app with pinned toolchain | Plain Svelte single-page app with base `/bhram/`, exact dependency versions, `save-exact`, `.nvmrc`, pinned `packageManager` field. | `pnpm install --frozen-lockfile` then `pnpm build` succeeds on a clean checkout; the page loads at `/bhram/`. | E01 | none | 3 | 2026-12-19 | 2026-12-19 | backlog |
| BH-002 | ESLint, Prettier, strict tsconfig and editorconfig | Configure ESLint with the Svelte plugin, Prettier, and strict TypeScript for the app and scripts. | Lint, format and typecheck pass and change nothing on a clean tree. | E01 | BH-001 | 2 | 2026-12-19 | 2026-12-19 | backlog |
| BH-003 | Makefile front door with every target from the tooling spec | Add each target from the tooling spec. Targets call `scripts/` and install locked dependencies first. | `make` lists every target; `make check` runs every CI check; no deploy target exists. | E01 | BH-002 | 3 | 2026-12-19 | 2026-12-19 | backlog |
| BH-004 | Lefthook hooks with gitleaks and Conventional Commits check | Pre-commit formats, lints, validates changed shaders and blocks secrets and large binaries. Commit-msg checks format. Pre-push type-checks and runs unit tests. | `make setup` installs hooks; a bad message or staged secret is rejected; pre-commit finishes in about 5 s. | E01 | BH-003, BH-006 | 3 | 2026-12-19 | 2026-12-19 | backlog |
| BH-005 | Vitest unit setup with logic coverage gate | Vitest for non-GPU logic, with a coverage gate of about 80% on logic folders only. | `make test` runs a sample test; coverage below the gate fails. | E01 | BH-003 | 2 | 2026-12-19 | 2026-12-19 | backlog |
| BH-006 | Shader pipeline: includes, shared library folder, validation | `vite-plugin-glsl` with `#include`, a shared shader library folder, `glslangValidator` for GLSL ES 3.00, minified production shaders. | `make shaders` fails on a broken sample shader; the production build holds minified shaders. | E01 | BH-003 | 3 | 2026-12-19 | 2026-12-19 | backlog |
| BH-007 | CI workflow running make check with pinned actions | Workflow on pull requests and pushes to main runs `make check`, including Prettier check, knip and madge. Actions pinned by SHA. | A test PR runs and passes; an unused export fails CI. | E01 | BH-003, BH-005 | 3 | 2026-12-19 | 2026-12-19 | backlog |
| BH-008 | Core size budget check | `make size` compares the gzipped core to an approved-number file. The build fails above it. | The 50 KB starting number is committed; `make size` fails above it; raising it is a deliberate change. | E01 | BH-001, BH-003 | 2 | 2026-12-19 | 2026-12-19 | backlog |
| BH-009 | Pages deploy workflow with CSP meta tag | Deploy job runs only on main after all checks, with GitHub's official Pages actions. CSP as a meta tag, no inline scripts. | A merge to main publishes at mshardul.github.io/bhram; a failing check blocks the deploy. | E01 | BH-007, BH-008 | 3 | 2026-12-19 | 2026-12-19 | backlog |
| BH-010 | Playwright and axe in three engines | Playwright in Chromium, WebKit and Firefox in `e2e/`, with axe and one smoke test. | CI runs the smoke test in all three engines and axe passes. | E01 | BH-007 | 3 | 2026-12-19 | 2026-12-19 | backlog |
| BH-011 | Vitest browser mode for Svelte components | One sample Svelte component tested in a real browser. | `make test` runs the component test locally and in CI. | E01 | BH-005, BH-010 | 2 | 2026-12-19 | 2026-12-19 | backlog |
| BH-012 | LICENSE, README, AGENTS.md, CLAUDE.md and PR template | AGPL-3.0 licence, README with prerequisites, AGENTS.md linking docs only, CLAUDE.md with `@AGENTS.md`, PR checklist. | A new developer runs the app from the README alone; CLAUDE.md holds only `@AGENTS.md`. | E01 | BH-003 | 2 | 2026-12-19 | 2026-12-19 | backlog |
| BH-013 | Write docs/conventions.md | Repo rules: exact pins, framework-free engine boundary, commit format, definition of done, pointer to ticket rules. | The file exists with metadata, and each rule appears in one place in the repo. | E01 | BH-003 | 2 | 2026-12-19 | 2026-12-19 | backlog |
| BH-014 | Protect main with a ruleset | Require a pull request and passing checks on main. Block force pushes. | `gh api repos/mshardul/bhram/rulesets` lists the rule; a direct push to main is rejected. | E01 | BH-007 | 1 | 2026-12-19 | 2026-12-19 | backlog |
| BH-015 | Claude config: settings, launch config and two skills | After the owner approves the exact contents: `.claude` settings, launch config, `new-scene` and `safety-review` skills; `settings.local.json` ignored. | Claude Code in the repo loads both skills; the launch config starts the dev server. | E01 | BH-016 | 2 | 2026-12-19 | 2026-12-19 | backlog |
| BH-016 | make new-scene scaffold from templates | Templates for a scene folder holding code, shaders and metadata. | `make new-scene NAME=x` creates a folder that builds and passes lint. | E01 | BH-006 | 2 | 2026-12-19 | 2026-12-19 | backlog |
| BH-017 | make dev-lan with local HTTPS certificate | `make setup` creates an mkcert certificate; the dev server runs over HTTPS on the local network. | A phone on the same Wi-Fi loads the dev page over HTTPS. | E01 | BH-003 | 2 | 2026-12-19 | 2026-12-19 | backlog |
| BH-018 | make release with git-cliff changelog | `make release` tags a version and generates the changelog from Conventional Commits. | Running it on a test commit creates a tag and a changelog entry. | E01 | BH-004 | 2 | 2026-12-19 | 2026-12-19 | backlog |
| BH-019 | Write rollback and PWA checklists, comfort-test and soak docs | Rollback checklist with the service-worker kill switch, manual PWA release checklist, comfort-test script, soak procedure. | Four docs exist with metadata and are linked from the hosting and testing specs. | none | BH-009 | 3 | 2026-12-19 | 2026-12-19 | backlog |
| BH-020 | Move open-item wording out of truth spec files | Spec files say "provisional", "not decided" and "deferred". Move each item to the open-items list and rewrite the passage as fact. | A search of truth files for those words finds only links to the plan. | none | none | 2 | 2026-12-19 | 2026-12-19 | backlog |
