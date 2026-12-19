import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { oversizedBinaries } from "./block-binaries.ts";
import { validateShaders } from "./shaders.ts";

function stagedFiles(): string[] {
    const output = execFileSync(
        "git",
        ["diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z"],
        {
            encoding: "utf8",
        },
    );
    return output.split("\0").filter((file) => file !== "");
}

function preCommit(): void {
    const files = stagedFiles();
    if (files.length === 0) {
        return;
    }

    const tooBig = oversizedBinaries(
        files
            .filter((file) => existsSync(file))
            .map((file) => ({ name: file, bytes: readFileSync(file) })),
    );
    if (tooBig.length > 0) {
        console.error(`staged binary exceeds 1 MiB: ${tooBig.join(", ")}`);
        process.exit(1);
    }

    execFileSync(
        "pnpm",
        ["exec", "prettier", "--write", "--ignore-unknown", "--", ...files],
        {
            stdio: "inherit",
        },
    );
    execFileSync("git", ["add", "--", ...files], { stdio: "inherit" });

    const lintable = files.filter(
        (file) => /\.(js|ts|svelte)$/.test(file) && existsSync(file),
    );
    if (lintable.length > 0) {
        execFileSync("pnpm", ["exec", "eslint", ...lintable], {
            stdio: "inherit",
        });
    }

    if (files.some((file) => file.endsWith(".glsl"))) {
        const result = validateShaders(process.cwd());
        if (!result.ok) {
            console.error(result.output);
            process.exit(1);
        }
    }

    const leaks = spawnSync(
        "gitleaks",
        ["protect", "--staged", "--redact", "--no-banner"],
        {
            encoding: "utf8",
        },
    );
    if (leaks.error) {
        console.error("gitleaks not found");
        process.exit(1);
    }
    if (leaks.status !== 0) {
        if (leaks.stdout) {
            console.error(leaks.stdout);
        }
        if (leaks.stderr) {
            console.error(leaks.stderr);
        }
        process.exit(leaks.status ?? 1);
    }
}

function isDirectRun(): boolean {
    const entry = process.argv[1];
    return entry !== undefined && import.meta.url === pathToFileURL(entry).href;
}

if (isDirectRun()) {
    preCommit();
}
