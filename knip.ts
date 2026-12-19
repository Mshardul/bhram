import type { KnipConfig } from "knip";

const config: KnipConfig = {
    entry: [
        "scripts/pre-commit.ts",
        "scripts/commit-message.ts",
        "scripts/new-scene.ts",
        "scripts/dev-https.ts",
        "scripts/mockup-review.ts",
        "scenes/*/index.ts",
    ],
    ignore: ["templates/**"],
    // Called from the Makefile. Knip does not read Make recipes.
    ignoreDependencies: ["madge", "svelte-check"],
    // System prerequisites, not npm packages.
    ignoreBinaries: ["glslangValidator", "gitleaks", "mkcert"],
};

export default config;
