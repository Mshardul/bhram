import { svelte } from "@sveltejs/vite-plugin-svelte";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

const coverage = {
    provider: "v8" as const,
    reporter: ["text"],
    reportsDirectory: "coverage",
    // About 80% of non-GPU logic. Shaders and UI markup are not gated.
    include: ["engine/**/*.ts", "shared/**/*.ts"],
    exclude: ["**/*.test.ts"],
    thresholds: {
        lines: 80,
        functions: 80,
        branches: 80,
        statements: 80,
    },
};

export default defineConfig({
    plugins: [svelte()],
    test: {
        // An empty run fails.
        passWithNoTests: false,
        coverage,
        projects: [
            {
                test: {
                    name: "unit",
                    include: [
                        "engine/**/*.test.ts",
                        "shared/**/*.test.ts",
                        "scripts/**/*.test.ts",
                    ],
                },
            },
            {
                test: {
                    name: "browser",
                    include: ["ui/**/*.browser.test.ts"],
                    browser: {
                        enabled: true,
                        headless: true,
                        provider: playwright(),
                        instances: [{ browser: "chromium" }],
                    },
                },
            },
        ],
    },
});
