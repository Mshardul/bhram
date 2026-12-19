import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("content security policy", () => {
    it("is a meta tag with no inline scripts", () => {
        const html = readFileSync("index.html", "utf8");

        expect(html).toContain('http-equiv="Content-Security-Policy"');
        expect(html).toContain("script-src 'self'");
        expect(html).not.toContain("unsafe-inline");
        expect(html).not.toContain("frame-ancestors");
        expect(html).not.toMatch(/<script(?![^>]*\bsrc=)[^>]*>/);
    });
});
