import { expect, test } from "@playwright/test";
import { startFresh } from "./title-controls";

test("a save under a newly added transit case can still Continue", async ({ browser }, info) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const key = "last-shift.save.v4";
  try {
    await page.goto("http://127.0.0.1:4178/");
    await startFresh(page, "default");
    const oldSave = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), key);
    Object.assign(oldSave, { x: 8, z: 9.75, stage: 1, hp: 71 });
    // Seed the legacy position before the app reads storage on its next load.
    await page.addInitScript(({ key, oldSave }) => localStorage.setItem(key, JSON.stringify(oldSave)), { key, oldSave });
    await page.reload();
    await page.locator("#continue-game").tap();
    await expect(page.locator("#location")).toHaveText("CENTRAL CORRIDOR");
    await expect(page.locator("#hp")).toHaveText("71");

    await page.getByRole("button", { name: "Pause game" }).tap();
    await page.getByRole("button", { name: "Save progress" }).tap();
    const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), key);
    expect(saved.stage).toBe(1);
    expect(saved.x).toBeCloseTo(8);
    expect(saved.z).toBeGreaterThan(10.06);
    expect(saved.z).toBeLessThan(10.4);
    await page.getByRole("button", { name: "Resume shift" }).tap();
    await page.screenshot({ path: info.outputPath("continued-beside-cover.png") });
  } finally { await page.close(); }
});
