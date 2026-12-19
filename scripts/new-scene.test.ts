import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { validateShaders } from "./shaders.ts";
import { createScene } from "./new-scene.ts";

const dirs: string[] = [];

afterEach(() => {
    for (const dir of dirs) {
        rmSync(dir, { recursive: true, force: true });
    }
    dirs.length = 0;
});

function tempRoot(): string {
    const dir = mkdtempSync(path.join(tmpdir(), "bhram-scene-"));
    dirs.push(dir);
    return dir;
}

describe("createScene", () => {
    it("writes code, shaders and metadata for a new scene", () => {
        const root = tempRoot();

        const created = createScene(root, "tide");

        expect(created).toBe(path.join(root, "scenes", "tide"));
        expect(existsSync(path.join(created, "index.ts"))).toBe(true);
        expect(existsSync(path.join(created, "metadata.ts"))).toBe(true);
        expect(existsSync(path.join(created, "scene.vert.glsl"))).toBe(true);
        expect(existsSync(path.join(created, "scene.frag.glsl"))).toBe(true);
        expect(
            readFileSync(path.join(created, "metadata.ts"), "utf8"),
        ).toContain('name: "tide"');
        expect(
            readFileSync(path.join(created, "index.ts"), "utf8"),
        ).not.toMatch(/svelte/i);
    });

    it("rejects a name that is not a folder slug", () => {
        const root = tempRoot();

        expect(() => createScene(root, "../escape")).toThrow(/NAME/);
        expect(() => createScene(root, "Tide")).toThrow(/NAME/);
        expect(existsSync(path.join(root, "scenes"))).toBe(false);
    });

    it("refuses to overwrite an existing scene folder", () => {
        const root = tempRoot();
        createScene(root, "tide");

        expect(() => createScene(root, "tide")).toThrow(/already exists/);
    });

    it("writes shaders that pass validation", () => {
        const root = tempRoot();
        createScene(root, "tide");

        expect(validateShaders(root).ok).toBe(true);
    });
});
