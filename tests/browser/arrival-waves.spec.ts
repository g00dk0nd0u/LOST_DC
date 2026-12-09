import { expect, test } from "@playwright/test";
import { startFresh } from "./title-controls";

for (const viewport of [
  { width: 390, height: 844 }, { width: 844, height: 390 },
  { width: 430, height: 932 }, { width: 932, height: 430 },
  { width: 1366, height: 768 },
]) {
  test(`fresh touch game warns of an outside arrival at ${viewport.width}×${viewport.height}`, async ({ browser }, testInfo) => {
    const context = await browser.newContext({ viewport, isMobile: true, hasTouch: true });
    try {
      const page = await context.newPage();
      const errors: string[] = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.goto("http://127.0.0.1:4178/");
      await startFresh(page, "default");
      await expect(page.locator("#rpg-event.show")).toHaveText(/Footsteps outside/, { timeout: 24000 });
      await page.screenshot({ path: testInfo.outputPath("first-arrival.png") });
      await page.locator("#map").tap();
      await expect(page.getByRole("heading", { name: "Know your way back." })).toBeVisible();
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}
