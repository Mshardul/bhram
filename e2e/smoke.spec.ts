import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("hello page is reachable and accessible", async ({ page }) => {
    await page.goto("/bhram/");
    await expect(page.getByRole("heading", { name: "Hello" })).toBeVisible();

    const csp = await page
        .locator('meta[http-equiv="Content-Security-Policy"]')
        .getAttribute("content");
    expect(csp).toContain("script-src 'self'");
    expect(csp).not.toContain("unsafe-inline");
    expect(await page.locator("script:not([src])").count()).toBe(0);

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
});
