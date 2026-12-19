import {
    existsSync,
    mkdirSync,
    readdirSync,
    readFileSync,
    writeFileSync,
} from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const NAME = /^[a-z][a-z0-9-]*$/;
const TEMPLATE_DIR = path.resolve("templates/scene");

export function createScene(root: string, name: string): string {
    if (!NAME.test(name)) {
        throw new Error(
            "NAME must be a lowercase slug, for example: make new-scene NAME=tide",
        );
    }

    const sceneDir = path.join(root, "scenes", name);
    if (existsSync(sceneDir)) {
        throw new Error(`scene already exists: ${name}`);
    }

    mkdirSync(sceneDir, { recursive: true });
    for (const file of readdirSync(TEMPLATE_DIR)) {
        const source = readFileSync(path.join(TEMPLATE_DIR, file), "utf8");
        writeFileSync(
            path.join(sceneDir, file),
            source.replaceAll("__NAME__", name),
        );
    }
    return sceneDir;
}

function isDirectRun(): boolean {
    const entry = process.argv[1];
    return entry !== undefined && import.meta.url === pathToFileURL(entry).href;
}

if (isDirectRun()) {
    const name = process.argv[2];
    if (name === undefined || name === "") {
        console.error("NAME is required. Usage: make new-scene NAME=x");
        process.exit(1);
    }
    try {
        const created = createScene(process.cwd(), name);
        console.log(`created ${path.relative(process.cwd(), created)}`);
    } catch (error) {
        console.error(error instanceof Error ? error.message : String(error));
        process.exit(1);
    }
}
