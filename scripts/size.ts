import { readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";

export type ManifestChunk = {
    file: string;
    isEntry?: boolean;
    imports?: string[];
    dynamicImports?: string[];
    isDynamicEntry?: boolean;
    css?: string[];
};

export type SizeResult = {
    ok: boolean;
    actual: number;
    approved: number;
};

export function gzipLength(bytes: Buffer): number {
    return gzipSync(bytes).length;
}

export function readApprovedBytes(file: string): number {
    const text = readFileSync(file, "utf8").trim();
    if (!/^[0-9]+$/.test(text)) {
        throw new Error(
            `approved core size must be an integer byte count: ${file}`,
        );
    }
    return Number(text);
}

export function coreAssetPaths(
    manifest: Record<string, ManifestChunk>,
): string[] {
    const files: string[] = [];
    const seenKeys = new Set<string>();
    const seenFiles = new Set<string>();
    const add = (file: string): void => {
        if (seenFiles.has(file)) {
            return;
        }
        seenFiles.add(file);
        files.push(file);
    };
    const visit = (key: string): void => {
        if (seenKeys.has(key)) {
            return;
        }
        seenKeys.add(key);
        const chunk = manifest[key];
        if (!chunk) {
            return;
        }
        add(chunk.file);
        for (const css of chunk.css ?? []) {
            add(css);
        }
        for (const imported of chunk.imports ?? []) {
            visit(imported);
        }
    };
    for (const [key, chunk] of Object.entries(manifest)) {
        if (chunk.isEntry) {
            visit(key);
        }
    }
    return files;
}

export function runSizeCheck(distDir: string, budgetFile: string): SizeResult {
    const manifest = JSON.parse(
        readFileSync(path.join(distDir, ".vite", "manifest.json"), "utf8"),
    ) as Record<string, ManifestChunk>;
    const approved = readApprovedBytes(budgetFile);
    let actual = 0;
    for (const file of coreAssetPaths(manifest)) {
        actual += gzipLength(readFileSync(path.join(distDir, file)));
    }
    return { ok: actual <= approved, actual, approved };
}

function isDirectRun(): boolean {
    const entry = process.argv[1];
    return entry !== undefined && import.meta.url === pathToFileURL(entry).href;
}

if (isDirectRun()) {
    const budgetFile = path.resolve("budget/core-gzip-bytes");
    const result = runSizeCheck(path.resolve("dist"), budgetFile);
    const message = `core gzip ${result.actual} bytes, approved ${result.approved} bytes (${path.relative(process.cwd(), budgetFile)})`;
    if (!result.ok) {
        console.error(message);
        process.exit(1);
    }
    console.log(message);
}
