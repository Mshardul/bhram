import { expect, test } from "vitest";
import { render } from "vitest-browser-svelte";
import App from "./App.svelte";

test("hello page shows the heading", async () => {
    const screen = await render(App);
    await expect
        .element(screen.getByRole("heading", { name: "Hello" }))
        .toBeVisible();
});
