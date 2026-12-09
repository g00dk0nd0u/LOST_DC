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
      const alert = page.locator("#rpg-event.show");
      await expect(alert).toHaveText(/Footsteps outside/, { timeout: 24000 });
      const box = (await alert.boundingBox())!;
      for (const selector of ["#stick", "#interact", "#sprint", "#night"]) {
        const button = (await page.locator(selector).boundingBox())!;
        const overlap = box.x < button.x + button.width && box.x + box.width > button.x &&
          box.y < button.y + button.height && box.y + box.height > button.y;
        expect(overlap, `arrival banner should not obscure ${selector}`).toBe(false);
      }
      await page.screenshot({ path: testInfo.outputPath("first-arrival.png") });
      await page.locator("#map").tap();
      await expect(page.getByRole("heading", { name: "Know your way back." })).toBeVisible();
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

test("fresh Survival keeps signaling new arrivals while the opening briefing stays available", async ({ browser }, testInfo) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try {
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:4178/");
    const event = page.locator("#rpg-event");
    await event.evaluate(box => {
      // The text is identical across arrivals, so count each show transition.
      const observer = new MutationObserver(records => {
        if (!box.classList.contains("show") ||
            !box.textContent?.startsWith("Footsteps outside") ||
            !records.some(record => !record.oldValue?.split(/\s+/).includes("show"))) return;
        box.dataset.testArrivalCount = String(Number(box.dataset.testArrivalCount ?? 0) + 1);
      });
      observer.observe(box, { attributes: true, attributeFilter: ["class"], attributeOldValue: true });
    });
    await startFresh(page, "default");
    await expect(event).toHaveAttribute("data-test-arrival-count", /^(?:[3-9]|1[0-2])$/, { timeout: 30000 });
    await page.screenshot({ path: testInfo.outputPath("repeated-arrivals.png") });
    await page.locator("#interact").tap();
    await expect(page.getByText("I’ll find Iman. Keep everyone together.", { exact: true })).toBeVisible();
  } finally {
    await context.close();
  }
});
