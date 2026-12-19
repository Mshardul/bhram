import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const SUBJECT =
    /^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\([a-z0-9._/-]+\))?!?: [^ ].+/;

export function isConventionalCommit(message: string): boolean {
    const subject = message
        .split("\n")
        .map((line) => line.trim())
        .find((line) => line !== "" && !line.startsWith("#"));
    if (subject === undefined) {
        return false;
    }
    // Git's own merge and revert subjects are not conventional-commit titles.
    if (subject.startsWith("Merge ") || subject.startsWith('Revert "')) {
        return true;
    }
    return SUBJECT.test(subject);
}

function isDirectRun(): boolean {
    const entry = process.argv[1];
    return entry !== undefined && import.meta.url === pathToFileURL(entry).href;
}

if (isDirectRun()) {
    const file = process.argv[2];
    if (file === undefined) {
        console.error("commit message file is required");
        process.exit(1);
    }
    if (!isConventionalCommit(readFileSync(file, "utf8"))) {
        console.error(
            "commit message must be a conventional commit, for example: feat: add scene",
        );
        process.exit(1);
    }
}
