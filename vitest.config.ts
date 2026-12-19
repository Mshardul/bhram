import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        // UI and shader tests are separate tickets. An empty run fails.
        include: [
            "engine/**/*.test.ts",
            "shared/**/*.test.ts",
            "scripts/**/*.test.ts",
        ],
        passWithNoTests: false,
        coverage: {
            provider: "v8",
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
        },
    },
});
