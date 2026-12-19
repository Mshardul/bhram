import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { networkInterfaces } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

export type CertificatePaths = {
    cert: string;
    key: string;
};

export type ViteServerOptions = {
    host: string | boolean;
    port: number;
    strictPort: boolean;
    https?: { cert: string; key: string };
};

const CERT_DIR = ".certs";

export function certificatePaths(root: string): CertificatePaths {
    return {
        cert: path.join(root, CERT_DIR, "dev.pem"),
        key: path.join(root, CERT_DIR, "dev-key.pem"),
    };
}

export function lanHosts(): string[] {
    const hosts = new Set(["localhost", "127.0.0.1", "::1"]);
    try {
        for (const addresses of Object.values(networkInterfaces())) {
            for (const address of addresses ?? []) {
                if (!address.internal) {
                    hosts.add(address.address);
                }
            }
        }
    } catch {
        // Some sandboxes cannot list interfaces; localhost still works.
    }
    return [...hosts];
}

function mkcert(args: string[]): void {
    const result = spawnSync("mkcert", args, { encoding: "utf8" });
    if (result.error) {
        throw new Error("mkcert not found");
    }
    if (result.status !== 0) {
        throw new Error(
            `${result.stderr || result.stdout || "mkcert failed"}`.trim(),
        );
    }
}

export function ensureCertificate(root: string): CertificatePaths {
    const paths = certificatePaths(root);
    mkdirSync(path.dirname(paths.cert), { recursive: true });
    mkcert(["-cert-file", paths.cert, "-key-file", paths.key, ...lanHosts()]);
    return paths;
}

export function viteServerOptions(
    root: string,
    lan: boolean,
): ViteServerOptions {
    if (!lan) {
        return {
            host: "127.0.0.1",
            port: 5173,
            strictPort: true,
        };
    }

    const paths = certificatePaths(root);
    if (!existsSync(paths.cert) || !existsSync(paths.key)) {
        throw new Error("HTTPS certificate missing. Run make setup.");
    }

    return {
        host: true,
        port: 5173,
        strictPort: true,
        https: {
            cert: readFileSync(paths.cert, "utf8"),
            key: readFileSync(paths.key, "utf8"),
        },
    };
}

function isDirectRun(): boolean {
    const entry = process.argv[1];
    return entry !== undefined && import.meta.url === pathToFileURL(entry).href;
}

if (isDirectRun()) {
    try {
        if (process.argv.includes("--setup")) {
            const paths = ensureCertificate(process.cwd());
            console.log(
                `local HTTPS certificate: ${path.relative(process.cwd(), paths.cert)}`,
            );
        } else if (process.argv.includes("--check")) {
            viteServerOptions(process.cwd(), true);
            const urls = lanHosts()
                .filter((host) => host.includes(".") && !host.includes(":"))
                .map((host) => `https://${host}:5173/bhram/`);
            console.log(urls.join("\n"));
        } else {
            console.error("usage: node scripts/dev-https.ts --setup|--check");
            process.exit(1);
        }
    } catch (error) {
        console.error(error instanceof Error ? error.message : String(error));
        process.exit(1);
    }
}
