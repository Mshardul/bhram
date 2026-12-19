import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { findLatestMockup, frameTimes, parseArgs } from "./mockup-review.ts";

const dirs: string[] = [];

afterEach(() => {
    for (const dir of dirs) {
        rmSync(dir, { recursive: true, force: true });
    }
    dirs.length = 0;
});

function tempRoot(): string {
    const dir = mkdtempSync(path.join(tmpdir(), "bhram-review-"));
    dirs.push(dir);
    return dir;
}

describe("frameTimes", () => {
    it("samples twice a second for ten seconds", () => {
        expect(frameTimes(10, 2)).toEqual([
            0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8,
            8.5, 9, 9.5,
        ]);
    });

    it("rejects a non-positive duration or fps", () => {
        expect(() => frameTimes(0, 2)).toThrow(/greater than 0/);
        expect(() => frameTimes(10, 0)).toThrow(/greater than 0/);
    });
});

describe("parseArgs", () => {
    it("defaults shots to 10 seconds at 2 fps", () => {
        const options = parseArgs(
            ["shots"],
            "/repo",
            new Date("2026-12-19T00:00:00.000Z"),
        );

        expect(options.mode).toBe("shots");
        expect(options.duration).toBe(10);
        expect(options.fps).toBe(2);
        expect(options.outDir).toBe(
            path.join(
                "/repo",
                ".superpowers",
                "review",
                "2026-12-19T000000000Z-shots",
            ),
        );
    });

    it("defaults video to 20 seconds", () => {
        const options = parseArgs(["video"], "/repo");

        expect(options.mode).toBe("video");
        expect(options.duration).toBe(20);
    });

    it("reads file, scene, duration and fps flags", () => {
        const options = parseArgs(
            [
                "shots",
                "--file",
                "mock.html",
                "--scene",
                "flight",
                "--duration",
                "4",
                "--fps",
                "1",
            ],
            "/repo",
        );

        expect(options.file).toBe("mock.html");
        expect(options.scene).toBe("flight");
        expect(options.duration).toBe(4);
        expect(options.fps).toBe(1);
    });
});

describe("findLatestMockup", () => {
    it("returns the newest html file in a brainstorm content folder", async () => {
        const root = tempRoot();
        const older = path.join(
            root,
            ".superpowers",
            "brainstorm",
            "a",
            "content",
        );
        const newer = path.join(
            root,
            ".superpowers",
            "brainstorm",
            "b",
            "content",
        );
        mkdirSync(older, { recursive: true });
        mkdirSync(newer, { recursive: true });
        writeFileSync(path.join(older, "old.html"), "old");
        await new Promise((resolve) => setTimeout(resolve, 20));
        writeFileSync(path.join(newer, "new.html"), "new");

        expect(findLatestMockup(root)).toBe(path.join(newer, "new.html"));
    });

    it("asks for FILE when no mockup exists", () => {
        const root = tempRoot();

        expect(() => findLatestMockup(root)).toThrow(/FILE=/);
    });
});
