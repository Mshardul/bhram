import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";

const dirs: string[] = [];

afterEach(() => {
    for (const dir of dirs) {
        rmSync(dir, { recursive: true, force: true });
    }
    dirs.length = 0;
});

function stagedRepo(contents: string): string {
    const root = path.join(process.cwd(), "node_modules", ".tmp");
    mkdirSync(root, { recursive: true });
    const dir = mkdtempSync(path.join(root, "bhram-secrets-"));
    dirs.push(dir);
    execFileSync("git", ["init", "-b", "main", "--template="], { cwd: dir });
    writeFileSync(path.join(dir, "secret.txt"), contents);
    execFileSync("git", ["add", "secret.txt"], { cwd: dir });
    return dir;
}

describe("gitleaks", () => {
    it("rejects a staged secret", () => {
        const key = ["AKIA", "1234567890ABCDEF"].join("");
        const dir = stagedRepo(`token=${key}\n`);
        const result = spawnSync(
            "gitleaks",
            ["protect", "--staged", "--redact", "--no-banner"],
            {
                cwd: dir,
                encoding: "utf8",
            },
        );
        expect(result.status).not.toBe(0);
    });

    it("allows a staged file with no secret", () => {
        const dir = stagedRepo("hello\n");
        const result = spawnSync(
            "gitleaks",
            ["protect", "--staged", "--redact", "--no-banner"],
            {
                cwd: dir,
                encoding: "utf8",
            },
        );
        expect(result.status).toBe(0);
    });
});
