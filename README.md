---
role: truth
created: 2026-12-19
last_updated: 2026-12-19
---

# Bhram

Generative trance visuals. Spec: [docs/v1](docs/v1/README.md). Licence: [AGPL-3.0](LICENSE).

## Prerequisites

- Node 24, matching [`.nvmrc`](.nvmrc)
- pnpm, matching the `packageManager` field in [`package.json`](package.json)
- [mkcert](https://github.com/FiloSottile/mkcert)
- `glslangValidator` (`glslang-tools` on Debian/Ubuntu, `glslang` on Homebrew)
- [gitleaks](https://github.com/gitleaks/gitleaks)
- Playwright browsers, installed after the first `make setup`

## Run

```
make setup
pnpm exec playwright install
make dev
```

Open http://127.0.0.1:5173/bhram/

Trust the local CA once with `mkcert -install`. For a phone on the same Wi-Fi, install that CA on the phone, then run `make dev-lan` and open the HTTPS URL it prints.

## Checks

```
make check
make e2e
```

`make check` runs the unit tests and the Chromium component test. `make e2e` runs the smoke test in Chromium, Firefox and WebKit.

## Docs

- [Docs](docs/README.md)
- [Conventions](docs/conventions.md)
- [Tickets](docs/tickets.md)
