import eslint from "@eslint/js";
import svelte from "eslint-plugin-svelte";
import eslintConfigPrettier from "eslint-config-prettier";
import globals from "globals";
import tseslint from "typescript-eslint";
import svelteConfig from "./svelte.config.js";

export default tseslint.config(
    // Generated and third-party files
    {
        ignores: [
            "dist/**",
            "node_modules/**",
            "coverage/**",
            "pnpm-lock.yaml",
            "docs/**",
        ],
    },
    // JavaScript and strict TypeScript
    eslint.configs.recommended,
    ...tseslint.configs.strict,
    // Svelte recommended rules, then turn off rules that fight Prettier
    ...svelte.configs["flat/recommended"],
    ...svelte.configs["flat/prettier"],
    eslintConfigPrettier,
    {
        files: ["ui/**/*.ts", "ui/**/*.svelte", "scenes/**/*.ts"],
        languageOptions: {
            globals: globals.browser,
        },
    },
    {
        files: [
            "vite.config.ts",
            "vitest.config.ts",
            "playwright.config.ts",
            "knip.ts",
            "*.config.js",
            "scripts/**/*.ts",
            "e2e/**/*.ts",
        ],
        languageOptions: {
            globals: globals.node,
        },
    },
    {
        files: ["**/*.svelte", "**/*.svelte.ts"],
        languageOptions: {
            parserOptions: {
                parser: tseslint.parser,
                extraFileExtensions: [".svelte"],
                svelteConfig,
            },
        },
    },
);
