import { spawnSync } from "node:child_process";
import {
    existsSync,
    mkdirSync,
    readdirSync,
    statSync,
    writeFileSync,
} from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium, type Page } from "@playwright/test";

export type ReviewMode = "shots" | "video";

export type ReviewOptions = {
    mode: ReviewMode;
    file?: string;
    scene?: string;
    duration: number;
    fps: number;
    outDir: string;
};

const VIEWPORT = { width: 1280, height: 720 };
const HIDE_CHROME = `
  nav, .name { display: none !important; }
`;

export function frameTimes(duration: number, fps: number): number[] {
    if (duration <= 0 || fps <= 0) {
        throw new Error("duration and fps must be greater than 0");
    }
    const count = Math.round(duration * fps);
    return Array.from({ length: count }, (_, index) => index / fps);
}

export function parseArgs(
    argv: string[],
    cwd: string,
    now = new Date(),
): ReviewOptions {
    const mode = argv[0];
    if (mode !== "shots" && mode !== "video") {
        throw new Error(
            "Usage: node scripts/mockup-review.ts shots|video [--file path] [--scene id] [--duration n] [--fps n]",
        );
    }

    const flags = readFlags(argv.slice(1));
    const duration = numberFlag(
        flags.duration,
        mode === "shots" ? 10 : 20,
        "duration",
    );
    const fps = numberFlag(flags.fps, 2, "fps");
    const stamp = now.toISOString().replaceAll(":", "").replaceAll(".", "");
    return {
        mode,
        file: flags.file,
        scene: flags.scene,
        duration,
        fps,
        outDir:
            flags.out ??
            path.join(cwd, ".superpowers", "review", `${stamp}-${mode}`),
    };
}

export function findLatestMockup(root: string): string {
    const brainstorm = path.join(root, ".superpowers", "brainstorm");
    if (!existsSync(brainstorm)) {
        throw new Error("no mockup found. Pass FILE=path/to/mockup.html");
    }

    let latest: { file: string; mtime: number } | undefined;
    for (const session of readdirSync(brainstorm)) {
        const content = path.join(brainstorm, session, "content");
        if (!existsSync(content) || !statSync(content).isDirectory()) {
            continue;
        }
        for (const name of readdirSync(content)) {
            if (!name.endsWith(".html")) {
                continue;
            }
            const file = path.join(content, name);
            const mtime = statSync(file).mtimeMs;
            if (latest === undefined || mtime > latest.mtime) {
                latest = { file, mtime };
            }
        }
    }

    if (latest === undefined) {
        throw new Error("no mockup found. Pass FILE=path/to/mockup.html");
    }
    return latest.file;
}

function readFlags(argv: string[]): Record<string, string> {
    const flags: Record<string, string> = {};
    for (let index = 0; index < argv.length; index += 1) {
        const token = argv[index];
        if (!token.startsWith("--")) {
            throw new Error(`unexpected argument: ${token}`);
        }
        const key = token.slice(2);
        const value = argv[index + 1];
        if (value === undefined || value.startsWith("--")) {
            throw new Error(`missing value for --${key}`);
        }
        flags[key] = value;
        index += 1;
    }
    return flags;
}

function numberFlag(
    value: string | undefined,
    fallback: number,
    name: string,
): number {
    if (value === undefined) {
        return fallback;
    }
    const parsed = Number(value);
    if (!Number.isFinite(parsed) || parsed <= 0) {
        throw new Error(`${name} must be a number greater than 0`);
    }
    return parsed;
}

function isDirectRun(): boolean {
    const entry = process.argv[1];
    return entry !== undefined && import.meta.url === pathToFileURL(entry).href;
}

async function hideChrome(page: Page): Promise<void> {
    await page.addStyleTag({ content: HIDE_CHROME });
}

async function sceneIds(page: Page): Promise<string[]> {
    const ids = await page.$$eval("nav button[data-scene]", (buttons) =>
        buttons
            .map((button) => button.getAttribute("data-scene"))
            .filter((id): id is string => id !== null && id !== ""),
    );
    return ids.length > 0 ? ids : ["scene"];
}

async function openScene(page: Page, scene: string): Promise<void> {
    const button = page.locator(`nav button[data-scene="${scene}"]`);
    if ((await button.count()) > 0) {
        await button.click({ force: true });
    }
    const fault = page.locator("#fault");
    if ((await fault.count()) > 0 && (await fault.isVisible())) {
        throw new Error(
            (await fault.textContent()) || "mockup failed to start",
        );
    }
    await page.waitForTimeout(800);
}

async function captureShots(
    page: Page,
    scene: string,
    options: ReviewOptions,
): Promise<void> {
    const sceneDir = path.join(options.outDir, scene);
    mkdirSync(sceneDir, { recursive: true });
    await openScene(page, scene);
    await hideChrome(page);

    const times = frameTimes(options.duration, options.fps);
    const started = Date.now();
    const frames: string[] = [];
    for (const [index, time] of times.entries()) {
        const wait = started + time * 1000 - Date.now();
        if (wait > 0) {
            await page.waitForTimeout(wait);
        }
        const file = path.join(
            sceneDir,
            `${String(index).padStart(2, "0")}.png`,
        );
        await page.screenshot({ path: file, type: "png" });
        frames.push(file);
    }

    const sheet = path.join(options.outDir, `${scene}-sheet.png`);
    await writeContactSheet(page, frames, times, sheet);
    writeFileSync(
        path.join(options.outDir, `${scene}.json`),
        `${JSON.stringify(
            {
                scene,
                duration: options.duration,
                fps: options.fps,
                frames: frames.map((file) =>
                    path.relative(options.outDir, file),
                ),
                sheet: path.basename(sheet),
            },
            null,
            2,
        )}\n`,
    );
}

async function writeContactSheet(
    page: Page,
    frames: string[],
    times: number[],
    sheet: string,
): Promise<void> {
    const columns = Math.min(5, frames.length);
    const cells = frames
        .map((file, index) => {
            const href = pathToFileURL(file).href;
            const label = `${times[index].toFixed(1)}s`;
            return `<figure><img src="${href}" alt=""><figcaption>${label}</figcaption></figure>`;
        })
        .join("");
    await page.setContent(`<!DOCTYPE html>
<html>
<head>
  <style>
    html, body { margin: 0; background: #111; color: #ddd; font: 12px sans-serif; }
    main { display: grid; grid-template-columns: repeat(${columns}, 1fr); gap: 6px; padding: 6px; }
    figure { margin: 0; }
    img { display: block; width: 100%; height: auto; }
    figcaption { padding: 2px 0 4px; }
  </style>
</head>
<body><main>${cells}</main></body>
</html>`);
    await page.screenshot({ path: sheet, type: "png", fullPage: true });
}

async function captureVideo(
    source: string,
    scene: string,
    options: ReviewOptions,
): Promise<void> {
    const videoDir = path.join(options.outDir, "raw");
    mkdirSync(videoDir, { recursive: true });
    const browser = await chromium.launch();
    const context = await browser.newContext({
        viewport: VIEWPORT,
        recordVideo: { dir: videoDir, size: VIEWPORT },
    });
    const page = await context.newPage();
    await page.goto(pathToFileURL(source).href);
    await openScene(page, scene);
    await hideChrome(page);
    await page.waitForTimeout(options.duration * 1000);
    const video = page.video();
    await context.close();
    await browser.close();
    if (video === null) {
        throw new Error(`no video recorded for ${scene}`);
    }
    const webm = await video.path();
    const mp4 = path.join(options.outDir, `${scene}.mp4`);
    const converted = spawnSync(
        "ffmpeg",
        ["-y", "-i", webm, "-an", "-pix_fmt", "yuv420p", mp4],
        { encoding: "utf8" },
    );
    if (converted.status !== 0) {
        throw new Error(
            converted.stderr || `ffmpeg failed to write ${scene}.mp4`,
        );
    }
}

export async function runReview(
    options: ReviewOptions,
    cwd: string,
): Promise<string> {
    const source = path.resolve(cwd, options.file ?? findLatestMockup(cwd));
    if (!existsSync(source)) {
        throw new Error(`mockup not found: ${source}`);
    }
    mkdirSync(options.outDir, { recursive: true });

    if (options.mode === "shots") {
        const browser = await chromium.launch();
        const page = await browser.newPage({ viewport: VIEWPORT });
        await page.goto(pathToFileURL(source).href);
        const scenes = (await sceneIds(page)).filter(
            (scene) => options.scene === undefined || scene === options.scene,
        );
        if (scenes.length === 0) {
            await browser.close();
            throw new Error(`scene not found: ${options.scene}`);
        }
        for (const scene of scenes) {
            await page.goto(pathToFileURL(source).href);
            await captureShots(page, scene, options);
        }
        await browser.close();
    } else {
        const browser = await chromium.launch();
        const page = await browser.newPage({ viewport: VIEWPORT });
        await page.goto(pathToFileURL(source).href);
        const scenes = (await sceneIds(page)).filter(
            (scene) => options.scene === undefined || scene === options.scene,
        );
        await browser.close();
        if (scenes.length === 0) {
            throw new Error(`scene not found: ${options.scene}`);
        }
        for (const scene of scenes) {
            await captureVideo(source, scene, options);
        }
    }

    writeFileSync(
        path.join(options.outDir, "review.json"),
        `${JSON.stringify(
            {
                mode: options.mode,
                source,
                duration: options.duration,
                fps: options.mode === "shots" ? options.fps : undefined,
            },
            null,
            2,
        )}\n`,
    );
    return options.outDir;
}

if (isDirectRun()) {
    try {
        const options = parseArgs(process.argv.slice(2), process.cwd());
        const outDir = await runReview(options, process.cwd());
        console.log(outDir);
    } catch (error) {
        console.error(error instanceof Error ? error.message : String(error));
        process.exit(1);
    }
}
