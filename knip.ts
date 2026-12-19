import type { KnipConfig } from "knip";

const config: KnipConfig = {
    entry: ["scripts/pre-commit.ts", "scripts/commit-message.ts"],
    // Called from the Makefile. Knip does not read Make recipes.
    ignoreDependencies: ["madge", "svelte-check"],
    // System prerequisites, not npm packages.
    ignoreBinaries: ["glslangValidator", "gitleaks"],
};

export default config;
