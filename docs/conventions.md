---
role: truth
created: 2026-12-19
last_updated: 2026-12-19
---

# Conventions

Repo rules for code, testing and commits. Specs live in [`v1/`](v1/README.md). Ticket rules live in [`tickets.md`](tickets.md).

## Pins

- Every dependency version is exact and matches the lockfile.
- `.npmrc` sets `save-exact=true`.
- A bump is a deliberate change. There are no automated bump pull requests.

## Engine boundary

- `engine/` and `scenes/` are framework-free TypeScript.
- The Svelte shell talks to the engine through the typed interface in [`v1/engineering/ui.md`](v1/engineering/ui.md).

## Commits

- The subject is a Conventional Commit: `type: summary` or `type(scope): summary`.
- Allowed types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
- Git merge and revert subjects are allowed.

## Testing

- Layers, engines and coverage live in [`v1/delivery/testing.md`](v1/delivery/testing.md).
- `make test-unit` runs unit tests and the logic coverage gate.
- `make test` runs `make test-unit` and the Chromium component test.
- Pre-push runs typecheck and `make test-unit`.

## Definition of done

- A ticket is done when its "what's required" is met.
- A pull request is done when the ticket's "what's required" is met, `make check` and `make e2e` pass, and the ticket row is updated.

## Tickets

- Ticket rules live in [`tickets.md`](tickets.md).
