import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";

/** @type {import('@sveltejs/vite-plugin-svelte').SvelteConfig} */
export default {
    // TypeScript in script blocks is compiled by Svelte. This preprocess
    // covers style languages and other Vite transforms.
    preprocess: vitePreprocess(),
};
