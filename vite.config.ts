import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";
import glsl from "vite-plugin-glsl";
import { viteServerOptions } from "./scripts/dev-https.ts";

export default defineConfig(async ({ mode }) => ({
    // GitHub Pages serves this app at /bhram/.
    base: "/bhram/",
    plugins: [
        svelte(),
        await glsl({
            include: ["**/*.glsl"],
            minify: mode === "production",
        }),
    ],
    build: {
        manifest: true,
        // Browser floor: Chrome, Edge, and Samsung Internet 120, Firefox 120, Safari 17.
        target: ["chrome120", "edge120", "firefox120", "safari17"],
    },
    server: viteServerOptions(process.cwd(), process.env.BHRAM_DEV_LAN === "1"),
    preview: {
        host: "127.0.0.1",
        port: 4173,
        strictPort: true,
    },
}));
