import { describe, expect, it } from "vitest";
import { cacheKey } from "./cache-key";

describe("cacheKey", () => {
    it("prefixes a bare name with bhram:", () => {
        expect(cacheKey("scenes")).toBe("bhram:scenes");
    });

    it("leaves a name that already has the prefix", () => {
        expect(cacheKey("bhram:scenes")).toBe("bhram:scenes");
    });
});
