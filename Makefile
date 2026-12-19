.PHONY: help deps setup dev dev-lan playground new-scene mockup-shots mockup-video format lint typecheck test test-unit e2e shaders secrets build preview size check hooks-pre-commit hooks-commit-msg release clean

help: deps
	@printf '%s\n' \
		'Targets:' \
		'  help        List all targets' \
		'  setup       Install locked dependencies, git hooks and the local HTTPS certificate' \
		'  dev         Dev server' \
		'  dev-lan     Dev server over HTTPS on local Wi-Fi' \
		'  playground  Scene playground' \
		'  new-scene   Scaffold a scene. Usage: make new-scene NAME=x' \
		'  mockup-shots  Scene screenshots for agent review. Defaults: 10s at 2 fps' \
		'  mockup-video  20s scene videos for human review' \
		'  format      Format with Prettier' \
		'  lint        Lint with ESLint' \
		'  typecheck   Typecheck TypeScript and Svelte' \
		'  test        Unit tests, the logic coverage gate, and the Chromium component test' \
		'  test-unit   Unit tests and the logic coverage gate' \
		'  e2e         Playwright smoke test in Chromium, Firefox and WebKit' \
		'  shaders     Validate shaders' \
		'  secrets     Scan the repo with gitleaks' \
		'  build       Production build' \
		'  preview     Serve the production build' \
		'  size        Check the gzipped core against budget/core-gzip-bytes' \
		'  check       Lockfile, format, lint, typecheck, shaders, secrets, knip, madge, unit and component tests, build, size' \
		'  release     Tag a version and write the changelog (BH-018)' \
		'  clean       Remove build outputs and caches'

deps:
	pnpm install --frozen-lockfile

setup: deps
	pnpm exec lefthook install
	node scripts/dev-https.ts --setup
	@printf '%s\n' \
		'dependencies installed' \
		'git hooks installed'

dev: deps
	pnpm exec vite

dev-lan: deps
	node scripts/dev-https.ts --check
	BHRAM_DEV_LAN=1 pnpm exec vite

playground: deps
	@echo 'the scene playground is not part of the skeleton yet' >&2
	@exit 1

new-scene: deps
	@test -n '$(NAME)' || { echo 'NAME is required. Usage: make new-scene NAME=x' >&2; exit 1; }
	node scripts/new-scene.ts '$(NAME)'

mockup-shots: deps
	node scripts/mockup-review.ts shots $(if $(FILE),--file '$(FILE)') $(if $(SCENE),--scene '$(SCENE)') $(if $(DURATION),--duration '$(DURATION)') $(if $(FPS),--fps '$(FPS)')

mockup-video: deps
	node scripts/mockup-review.ts video $(if $(FILE),--file '$(FILE)') $(if $(SCENE),--scene '$(SCENE)') $(if $(DURATION),--duration '$(DURATION)')

format: deps
	pnpm exec prettier --write .

lint: deps
	pnpm exec eslint .

typecheck: deps
	pnpm exec svelte-check --tsconfig ./tsconfig.app.json --threshold error
	pnpm exec tsc -b --pretty false

test-unit: deps
	pnpm exec vitest run --project unit --coverage

test: test-unit
	pnpm exec vitest run --project browser

e2e: deps
	pnpm exec playwright test

shaders: deps
	node scripts/shaders.ts

build: deps
	pnpm exec vite build
	node scripts/shaders.ts --bundle

preview: deps
	pnpm exec vite preview

size: build
	node scripts/size.ts

check: deps
	pnpm exec prettier --check .
	pnpm exec eslint .
	pnpm exec svelte-check --tsconfig ./tsconfig.app.json --threshold error
	pnpm exec tsc -b --pretty false
	@$(MAKE) shaders
	@$(MAKE) secrets
	pnpm exec knip
	@dirs=''; \
	for dir in ui shared engine scenes; do [ -d "$$dir" ] && dirs="$$dirs $$dir"; done; \
	pnpm exec madge --circular --extensions ts $$dirs
	@$(MAKE) test
	@$(MAKE) size

secrets:
	gitleaks detect --redact --no-banner

hooks-pre-commit:
	node scripts/pre-commit.ts

hooks-commit-msg:
	node scripts/commit-message.ts '$(FILE)'

release: deps
	@echo 'release is BH-018' >&2
	@exit 1

clean:
	rm -rf dist coverage node_modules/.vite node_modules/.tmp
