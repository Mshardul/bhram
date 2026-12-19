import path from "node:path";

const BINARY_BYTE_LIMIT = 1024 * 1024;

const BINARY_EXTENSIONS = new Set([
    ".png",
    ".jpg",
    ".jpeg",
    ".gif",
    ".webp",
    ".ico",
    ".wasm",
    ".zip",
    ".mp4",
    ".mp3",
    ".woff",
    ".woff2",
    ".ttf",
    ".otf",
    ".pdf",
    ".bin",
]);

export function oversizedBinaries(
    files: { name: string; bytes: Buffer }[],
): string[] {
    return files
        .filter(
            (file) =>
                isBinary(file.name, file.bytes) &&
                file.bytes.length > BINARY_BYTE_LIMIT,
        )
        .map((file) => file.name);
}

function isBinary(name: string, bytes: Buffer): boolean {
    return (
        BINARY_EXTENSIONS.has(path.extname(name).toLowerCase()) ||
        bytes.includes(0)
    );
}
