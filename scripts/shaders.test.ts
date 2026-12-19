import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
    bundledShaderIsMinified,
    expandIncludes,
    validateShaders,
} from "./shaders.ts";

const dirs: string[] = [];

afterEach(() => {
    for (const dir of dirs) {
        rmSync(dir, { recursive: true, force: true });
    }
    dirs.length = 0;
});

function tempDir(): string {
    const dir = mkdtempSync(path.join(tmpdir(), "bhram-shaders-"));
    dirs.push(dir);
    return dir;
}

describe("expandIncludes", () => {
    it("inlines a quoted include relative to the current file", () => {
        const dir = tempDir();
        writeFileSync(
            path.join(dir, "noise.glsl"),
            "float bhramHash() { return 1.0; }\n",
        );
        const entry = path.join(dir, "entry.frag.glsl");
        writeFileSync(entry, '#include "./noise.glsl"\n');

        const expanded = expandIncludes(entry);

        expect(expanded).toContain("float bhramHash()");
        expect(expanded).not.toContain("#include");
    });

    it("fails when an include is missing", () => {
        const dir = tempDir();
        const entry = path.join(dir, "entry.frag.glsl");
        writeFileSync(entry, '#include "./missing.glsl"\n');

        expect(() => expandIncludes(entry)).toThrow(/missing\.glsl/);
    });
});

describe("validateShaders", () => {
    it("rejects a broken fragment shader", () => {
        const dir = tempDir();
        writeFileSync(
            path.join(dir, "broken.frag.glsl"),
            ["#version 300 es", "void main() { float x = ; }", ""].join("\n"),
        );

        const result = validateShaders(dir);

        expect(result.ok).toBe(false);
        expect(result.output).toMatch(/broken\.frag\.glsl/);
    });

    it("accepts a shader that includes the shared library", () => {
        const dir = tempDir();
        mkdirSync(path.join(dir, "lib"));
        writeFileSync(
            path.join(dir, "lib", "noise.glsl"),
            "float bhramHash() { return 1.0; }\n",
        );
        writeFileSync(
            path.join(dir, "entry.frag.glsl"),
            [
                "#version 300 es",
                "precision highp float;",
                '#include "./lib/noise.glsl"',
                "out vec4 fragColor;",
                "void main() { fragColor = vec4(bhramHash()); }",
                "",
            ].join("\n"),
        );

        expect(validateShaders(dir).ok).toBe(true);
    });

    it("rejects a library file that no entry shader includes", () => {
        const dir = tempDir();
        writeFileSync(
            path.join(dir, "entry.frag.glsl"),
            [
                "#version 300 es",
                "precision highp float;",
                "out vec4 fragColor;",
                "void main() { fragColor = vec4(1.0); }",
                "",
            ].join("\n"),
        );
        writeFileSync(
            path.join(dir, "orphan.glsl"),
            "float bhramOrphan() { return 1.0; }\n",
        );

        expect(validateShaders(dir).ok).toBe(false);
    });
});

describe("bundledShaderIsMinified", () => {
    it("requires the shared shader and rejects its source comment", () => {
        expect(
            bundledShaderIsMinified("float bhramValueNoise(){return 1.0;}"),
        ).toBe(true);
        expect(
            bundledShaderIsMinified(
                "/* bhram-shader-comment */ float bhramValueNoise(){return 1.0;}",
            ),
        ).toBe(false);
        expect(bundledShaderIsMinified("float other(){return 1.0;}")).toBe(
            false,
        );
    });
});
