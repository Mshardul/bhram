import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
    coreAssetPaths,
    gzipLength,
    readApprovedBytes,
    runSizeCheck,
} from "./size.ts";

const dirs: string[] = [];

afterEach(() => {
    for (const dir of dirs) {
        rmSync(dir, { recursive: true, force: true });
    }
    dirs.length = 0;
});

function tempDir(): string {
    const dir = mkdtempSync(path.join(tmpdir(), "bhram-size-"));
    dirs.push(dir);
    return dir;
}

describe("core size budget", () => {
    it("commits a 50 KiB starting number", () => {
        expect(readApprovedBytes("budget/core-gzip-bytes")).toBe(50 * 1024);
    });

    it("counts the entry and static imports, not dynamic scene chunks", () => {
        expect(
            coreAssetPaths({
                "ui/main.ts": {
                    file: "assets/index.js",
                    isEntry: true,
                    imports: ["_engine.js"],
                    dynamicImports: ["scenes/tide.ts"],
                    css: ["assets/index.css"],
                },
                "_engine.js": { file: "assets/engine.js" },
                "scenes/tide.ts": {
                    file: "assets/tide.js",
                    isDynamicEntry: true,
                },
            }).sort(),
        ).toEqual(["assets/engine.js", "assets/index.css", "assets/index.js"]);
    });

    it("fails when the gzipped core is above the approved number", () => {
        const dir = tempDir();
        const dist = path.join(dir, "dist");
        mkdirSync(path.join(dist, "assets"), { recursive: true });
        writeFileSync(path.join(dist, "assets", "index.js"), "a".repeat(4000));
        mkdirSync(path.join(dist, ".vite"), { recursive: true });
        writeFileSync(
            path.join(dist, ".vite", "manifest.json"),
            JSON.stringify({
                "ui/main.ts": {
                    file: "assets/index.js",
                    isEntry: true,
                },
            }),
        );
        const budget = path.join(dir, "budget");
        writeFileSync(budget, "10\n");

        const result = runSizeCheck(dist, budget);

        expect(result.ok).toBe(false);
        expect(result.actual).toBe(gzipLength(Buffer.from("a".repeat(4000))));
        expect(result.approved).toBe(10);
    });

    it("passes when the gzipped core is within the approved number", () => {
        const dir = tempDir();
        const dist = path.join(dir, "dist");
        mkdirSync(path.join(dist, ".vite"), { recursive: true });
        mkdirSync(path.join(dist, "assets"), { recursive: true });
        writeFileSync(path.join(dist, "assets", "index.js"), "ok");
        writeFileSync(
            path.join(dist, ".vite", "manifest.json"),
            JSON.stringify({
                "ui/main.ts": {
                    file: "assets/index.js",
                    isEntry: true,
                },
            }),
        );
        const budget = path.join(dir, "budget");
        writeFileSync(budget, "51200\n");

        expect(runSizeCheck(dist, budget).ok).toBe(true);
    });
});
