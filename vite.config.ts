import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";

export default defineConfig({
    // GitHub Pages serves this app at /bhram/.
    base: "/bhram/",
    plugins: [svelte()],
    build: {
        // Browser floor: Chrome, Edge, and Samsung Internet 120, Firefox 120, Safari 17.
        target: ["chrome120", "edge120", "firefox120", "safari17"],
    },
    server: {
        host: "127.0.0.1",
        port: 5173,
        strictPort: true,
    },
    preview: {
        host: "127.0.0.1",
        port: 4173,
        strictPort: true,
    },
});
