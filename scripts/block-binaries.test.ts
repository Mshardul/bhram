import { describe, expect, it } from "vitest";
import { oversizedBinaries } from "./block-binaries.ts";

describe("oversizedBinaries", () => {
    it("rejects a binary over 1 MiB", () => {
        const bytes = Buffer.alloc(1024 * 1024 + 1, 0);
        expect(oversizedBinaries([{ name: "icon.png", bytes }])).toEqual([
            "icon.png",
        ]);
    });

    it("allows a small binary and a large text file", () => {
        const small = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
        const text = Buffer.from("a".repeat(1024 * 1024 + 1));
        expect(oversizedBinaries([{ name: "icon.png", bytes: small }])).toEqual(
            [],
        );
        expect(oversizedBinaries([{ name: "notes.txt", bytes: text }])).toEqual(
            [],
        );
    });
});
