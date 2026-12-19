.PHONY: help deps setup dev dev-lan playground new-scene format lint typecheck test shaders build preview size check release clean

help: deps
	@printf '%s\n' \
		'Targets:' \
		'  help        List all targets' \
		'  setup       Install locked dependencies. Hooks are BH-004. The HTTPS certificate is BH-017.' \
		'  dev         Dev server' \
		'  dev-lan     Dev server over HTTPS on local Wi-Fi (BH-017)' \
		'  playground  Scene playground' \
		'  new-scene   Scaffold a scene. Usage: make new-scene NAME=x (BH-016)' \
		'  format      Format with Prettier' \
		'  lint        Lint with ESLint' \
		'  typecheck   Typecheck TypeScript and Svelte' \
		'  test        Unit tests and the logic coverage gate' \
		'  shaders     Validate shaders. No shaders yet passes; a .glsl file fails until BH-006.' \
		'  build       Production build' \
		'  preview     Serve the production build' \
		'  size        Core size budget (BH-008)' \
		'  check       Lockfile, format, lint, typecheck, shaders, knip, madge, unit tests, build' \
		'  release     Tag a version and write the changelog (BH-018)' \
		'  clean       Remove build outputs and caches'

deps:
	pnpm install --frozen-lockfile

setup: deps
	@printf '%s\n' \
		'dependencies installed' \
		'git hooks: BH-004' \
		'local HTTPS certificate: BH-017'

dev: deps
	pnpm exec vite

dev-lan: deps
	@echo 'dev-lan is BH-017' >&2
	@exit 1

playground: deps
	@echo 'the scene playground is not part of the skeleton yet' >&2
	@exit 1

new-scene: deps
	@test -n '$(NAME)' || { echo 'NAME is required. Usage: make new-scene NAME=x' >&2; exit 1; }
	@echo 'new-scene is BH-016' >&2
	@exit 1

format: deps
	pnpm exec prettier --write .

lint: deps
	pnpm exec eslint .

typecheck: deps
	pnpm exec svelte-check --tsconfig ./tsconfig.app.json --threshold error
	pnpm exec tsc -b --pretty false

test: deps
	pnpm exec vitest run --coverage

shaders: deps
	@found=$$(find . -name '*.glsl' -not -path './node_modules/*' -not -path './dist/*' -print -quit); \
	if [ -n "$$found" ]; then echo "shader validation is BH-006 ($$found)" >&2; exit 1; fi; \
	echo 'no shaders to validate'

build: deps
	pnpm exec vite build

preview: deps
	pnpm exec vite preview

size: deps
	@echo 'core size budget is BH-008' >&2
	@exit 1

check: deps
	pnpm exec prettier --check .
	pnpm exec eslint .
	pnpm exec svelte-check --tsconfig ./tsconfig.app.json --threshold error
	pnpm exec tsc -b --pretty false
	@$(MAKE) shaders
	pnpm exec knip
	@dirs=''; \
	for dir in ui shared engine; do [ -d "$$dir" ] && dirs="$$dirs $$dir"; done; \
	pnpm exec madge --circular --extensions ts $$dirs
	pnpm exec vitest run --coverage
	pnpm exec vite build

release: deps
	@echo 'release is BH-018' >&2
	@exit 1

clean:
	rm -rf dist coverage node_modules/.vite node_modules/.tmp
