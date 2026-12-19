import { describe, expect, it } from "vitest";
import { isConventionalCommit } from "./commit-message.ts";

describe("isConventionalCommit", () => {
    it("accepts a conventional subject", () => {
        expect(isConventionalCommit("feat: add hooks\n")).toBe(true);
        expect(
            isConventionalCommit("fix(size)!: reject oversized binaries\n"),
        ).toBe(true);
    });

    it("rejects a message that is not a conventional commit", () => {
        expect(isConventionalCommit("update stuff\n")).toBe(false);
        expect(isConventionalCommit("feat:\n")).toBe(false);
        expect(isConventionalCommit("\n")).toBe(false);
    });
});
