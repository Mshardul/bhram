---

## role: truth
created: 2026-12-19
last_updated: 2026-12-19

# Hosting, deployment and licence

Bhram ships from a public repo on GitHub Pages at mshardul.github.io/bhram, under AGPL-3.0, deployed only by CI.

## Hosting

| Item | Decision |
| --- | --- |
| URL | mshardul.github.io/bhram (shared origin with other Pages projects) |
| Repo | Public, on the personal account mshardul |
| Licence | AGPL-3.0 |
| Contributions | Contributor licence agreement (CLA) required, preserving the right to relicense; the CLA tooling is set up when the first outside contribution arrives |
| Deploy | GitHub Actions on push to main: install, lint, type-check, shader validation, tests, build, size check, then GitHub’s official Pages deployment |
| Rollback | Re-run the deploy on an earlier commit, following a written rollback checklist that includes the service-worker kill switch |
| Testing before release | Local Wi-Fi with HTTPS (`make dev-lan`) for development; no staging site. Service worker, install, update and standalone behaviour are verified on production after merge |

**Pages constraints accepted:** no custom response headers, so no custom cache headers (the service worker and hashed filenames handle caching) and no `SharedArrayBuffer` (the worker uses message passing). HTTPS is automatic.

## Security

- A Content Security Policy as a `<meta>` tag, and no inline scripts.
- `frame-ancestors` cannot be set through a meta tag; this limitation is accepted.

## Shared origin

Every Pages project under mshardul.github.io shares one origin: storage, cache storage and quota.

- Every key, database and cache name prefixed `bhram:`; Bhram’s own resets touch only that namespace.
- Service worker scoped to `/bhram/`.
- Rule for other projects: the root site must never register a root-scoped service worker, and no project on the origin may call `localStorage.clear()` or delete other projects’ caches.
- Accepted risk: namespacing does not protect against another project wiping the whole origin’s storage. This is protected by the rule above, not by technical isolation.
- Manifest `id`, `start_url` and `scope` pinned to `/bhram/`.
- The repo name `bhram` and the username `mshardul` are frozen; changing either breaks every install.
- Quota and eviction are shared across the origin; a heavy neighbouring project could trigger eviction for all.
- Moving to a custom domain later: GitHub redirects automatically, but installs and caches do not move; users reinstall, with settings carried over by a one-time handoff link.

## Name

Before any app-store or paid launch, run a trademark check on “Bhram” in the software classes.
