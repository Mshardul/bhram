import {
    chmodSync,
    existsSync,
    mkdirSync,
    mkdtempSync,
    readFileSync,
    rmSync,
    writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
    certificatePaths,
    ensureCertificate,
    lanHosts,
    viteServerOptions,
} from "./dev-https.ts";

const dirs: string[] = [];
const originalPath = process.env.PATH;

afterEach(() => {
    process.env.PATH = originalPath;
    for (const dir of dirs) {
        rmSync(dir, { recursive: true, force: true });
    }
    dirs.length = 0;
});

function tempRoot(): string {
    const dir = mkdtempSync(path.join(tmpdir(), "bhram-https-"));
    dirs.push(dir);
    return dir;
}

function installFakeMkcert(root: string): string {
    const bin = path.join(root, "bin");
    mkdirSync(bin);
    const mkcert = path.join(bin, "mkcert");
    writeFileSync(
        mkcert,
        `#!/bin/sh
if [ "$1" = "-install" ]; then
  exit 0
fi
cert=""
key=""
while [ "$#" -gt 0 ]; do
  case "$1" in
    -cert-file) cert="$2"; shift 2 ;;
    -key-file) key="$2"; shift 2 ;;
    *) shift ;;
  esac
done
printf 'cert' > "$cert"
printf 'key' > "$key"
`,
    );
    chmodSync(mkcert, 0o755);
    process.env.PATH = `${bin}${path.delimiter}${originalPath ?? ""}`;
    return mkcert;
}

describe("lanHosts", () => {
    it("always includes localhost names used by the certificate", () => {
        expect(lanHosts()).toEqual(
            expect.arrayContaining(["localhost", "127.0.0.1", "::1"]),
        );
    });
});

describe("ensureCertificate", () => {
    it("fails when mkcert is missing", () => {
        const root = tempRoot();
        process.env.PATH = root;

        expect(() => ensureCertificate(root)).toThrow(/mkcert/);
    });

    it("writes the certificate and key with mkcert", () => {
        const root = tempRoot();
        installFakeMkcert(root);

        const paths = ensureCertificate(root);

        expect(paths).toEqual(certificatePaths(root));
        expect(readFileSync(paths.cert, "utf8")).toBe("cert");
        expect(readFileSync(paths.key, "utf8")).toBe("key");
    });
});

describe("viteServerOptions", () => {
    it("keeps the local HTTP server on loopback", () => {
        const root = tempRoot();

        expect(viteServerOptions(root, false)).toEqual({
            host: "127.0.0.1",
            port: 5173,
            strictPort: true,
        });
    });

    it("serves HTTPS on the local network when certificates exist", () => {
        const root = tempRoot();
        const paths = certificatePaths(root);
        mkdirSync(path.dirname(paths.cert), { recursive: true });
        writeFileSync(paths.cert, "cert");
        writeFileSync(paths.key, "key");

        const options = viteServerOptions(root, true);

        expect(options.host).toBe(true);
        expect(options.https).toEqual({
            cert: "cert",
            key: "key",
        });
        expect(existsSync(paths.cert)).toBe(true);
    });

    it("refuses LAN HTTPS when the certificate is missing", () => {
        const root = tempRoot();

        expect(() => viteServerOptions(root, true)).toThrow(/make setup/);
    });
});
