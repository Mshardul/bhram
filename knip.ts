import type { KnipConfig } from "knip";

const config: KnipConfig = {
    // Called from the Makefile. Knip does not read Make recipes.
    ignoreDependencies: ["madge", "svelte-check"],
};

export default config;
