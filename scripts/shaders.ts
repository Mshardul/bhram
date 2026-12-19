import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const INCLUDE = /^\s*#include\s+([^\s<>]+)\s*;?\s*$/;
const ENTRY = /\bvoid\s+main\s*\(/;
const SKIP_DIRS = new Set([
    "node_modules",
    "dist",
    "coverage",
    ".git",
    ".pnpm-store",
]);

type Stage = "frag" | "vert" | "comp";

export type ShaderResult = {
    ok: boolean;
    output: string;
};

function includeTarget(fromFile: string, token: string): string {
    const spec = token.replace(/;$/, "").replace(/^["']|["']$/g, "");
    let target = path.resolve(path.dirname(fromFile), spec);
    if (path.extname(target) === "") {
        target += ".glsl";
    }
    return target;
}

export function expandIncludes(file: string, stack: string[] = []): string {
    const abs = path.resolve(file);
    if (stack.includes(abs)) {
        throw new Error(`shader include cycle: ${abs}`);
    }
    const source = readFileSync(abs, "utf8");
    const next = [...stack, abs];
    return source
        .split("\n")
        .map((line) => {
            const match = INCLUDE.exec(line);
            if (!match) {
                return line;
            }
            const target = includeTarget(abs, match[1]);
            if (!existsSync(target)) {
                throw new Error(`missing shader include ${match[1]}`);
            }
            return expandIncludes(target, next);
        })
        .join("\n");
}

function shaderFiles(root: string): string[] {
    const found: string[] = [];
    const walk = (dir: string): void => {
        for (const entry of readdirSync(dir)) {
            if (SKIP_DIRS.has(entry)) {
                continue;
            }
            const full = path.join(dir, entry);
            const info = statSync(full);
            if (info.isDirectory()) {
                walk(full);
            } else if (entry.endsWith(".glsl")) {
                found.push(full);
            }
        }
    };
    walk(root);
    return found;
}

function stageOf(file: string): Stage | undefined {
    const match = path.basename(file).match(/\.(frag|vert|comp)\.glsl$/);
    if (!match) {
        return undefined;
    }
    return match[1] as Stage;
}

function includesOf(file: string): string[] {
    const source = readFileSync(file, "utf8");
    const targets: string[] = [];
    for (const line of source.split("\n")) {
        const match = INCLUDE.exec(line);
        if (match) {
            targets.push(includeTarget(file, match[1]));
        }
    }
    return targets;
}

function runGlslang(
    source: string,
    stage: Stage,
): { ok: boolean; output: string } {
    const result = spawnSync("glslangValidator", ["--stdin", "-S", stage], {
        input: source,
        encoding: "utf8",
    });
    if (result.error) {
        return { ok: false, output: "glslangValidator not found" };
    }
    const output = `${result.stdout ?? ""}${result.stderr ?? ""}`.trim();
    return { ok: result.status === 0, output };
}

export function validateShaders(root: string): ShaderResult {
    const files = shaderFiles(path.resolve(root));
    if (files.length === 0) {
        return { ok: true, output: "no shaders to validate" };
    }

    const messages: string[] = [];
    const entries = files.filter((file) =>
        ENTRY.test(readFileSync(file, "utf8")),
    );
    const reachable = new Set<string>();
    const queue = [...entries];
    while (queue.length > 0) {
        const file = queue.pop();
        if (file === undefined || reachable.has(file)) {
            continue;
        }
        reachable.add(file);
        for (const target of includesOf(file)) {
            if (!existsSync(target)) {
                messages.push(
                    `missing shader include ${path.basename(target)} from ${path.relative(root, file)}`,
                );
                continue;
            }
            queue.push(target);
        }
    }

    for (const file of files) {
        if (!reachable.has(file)) {
            messages.push(
                `shader is not included by an entry: ${path.relative(root, file)}`,
            );
        }
    }

    for (const file of entries) {
        const stage = stageOf(file);
        const rel = path.relative(root, file);
        if (stage === undefined) {
            messages.push(
                `${rel}: entry shader needs a .frag.glsl, .vert.glsl, or .comp.glsl name`,
            );
            continue;
        }
        let expanded: string;
        try {
            expanded = expandIncludes(file);
        } catch (error) {
            messages.push(
                `${rel}: ${error instanceof Error ? error.message : String(error)}`,
            );
            continue;
        }
        const compiled = runGlslang(expanded, stage);
        if (!compiled.ok) {
            messages.push([rel, compiled.output].filter(Boolean).join("\n"));
        }
    }

    return { ok: messages.length === 0, output: messages.join("\n") };
}

export function bundledShaderIsMinified(source: string): boolean {
    return (
        source.includes("bhramValueNoise") &&
        !source.includes("bhram-shader-comment")
    );
}

function checkBundle(): void {
    const assets = path.resolve("dist/assets");
    const source = readdirSync(assets)
        .filter((file) => file.endsWith(".js"))
        .map((file) => readFileSync(path.join(assets, file), "utf8"))
        .join("\n");
    if (!bundledShaderIsMinified(source)) {
        console.error(
            "production bundle is missing the minified shared shader",
        );
        process.exit(1);
    }
    console.log("production shaders are minified");
}

function isDirectRun(): boolean {
    const entry = process.argv[1];
    return entry !== undefined && import.meta.url === pathToFileURL(entry).href;
}

if (isDirectRun()) {
    if (process.argv.includes("--bundle")) {
        checkBundle();
    } else {
        const result = validateShaders(process.cwd());
        if (result.output !== "") {
            const write = result.ok ? console.log : console.error;
            write(result.output);
        }
        if (!result.ok) {
            process.exit(1);
        }
    }
}
