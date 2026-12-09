import { expect, test, type Page } from "@playwright/test";
import { startFresh } from "./title-controls";

async function briefing(page: Page) {
  await page.locator("#interact").tap();
  await page.getByText("I’ll find Iman. Keep everyone together.", { exact: true }).tap();
  await page.getByText("Back to the facility", { exact: true }).tap();
}
async function walkNear(page: Page, x: number, z: number) {
  await page.evaluate(([x,z]) => {
    const g = (window as any).__game;
    g.walkTo(x, z);
    for (let i = 0; i < 350 && g.path.length; i++) g.step(1/60);
  }, [x,z]);
  await expect.poll(() => page.evaluate(([x,z]) => {
    const s = (window as any).__game.state;
    return Math.hypot(s.x - x, s.z - z);
  }, [x,z])).toBeLessThan(.75);
}

test("find, equip and place a drawer gadget through the touch interface", async ({ browser }, info) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try {
    await page.goto("/?test");
    await startFresh(page);
    await briefing(page);
    await walkNear(page, 4.5, 4);
    await page.locator("#inventory").tap();
    await page.getByRole("button", { name: "Search · Reception drawer" }).tap();
    await expect(page.locator("#rpg-event.show")).toHaveText("Found · Banana peel");
    await page.locator("#inventory").tap();
    const slot = page.getByRole("button", { name: /Banana peel/ });
    await expect(slot.locator("svg")).toBeVisible();
    await expect(slot).toContainText("×1");
    await page.screenshot({ path: info.outputPath("gadget-inventory.png") });
    await slot.tap();
    await expect(page.getByRole("button", { name: "Place Banana peel" })).toBeVisible();
    await walkNear(page, 9.5, 11);
    await page.getByRole("button", { name: "Place Banana peel" }).tap();
    await expect(page.locator("#rpg-event.show")).toHaveText("Placed · Banana peel");
    await expect(page.locator(".gadget-marker.placed svg")).toBeVisible();
    await expect(page.getByRole("button", { name: "Place Banana peel" })).toHaveCount(0);
    await page.screenshot({ path: info.outputPath("placed-banana.png") });
  } finally { await page.close(); }
});

test("standard gamepad can move, run, interact, open the pack and disconnect safely", async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  try {
    await page.addInitScript(() => {
      const pad = { id: "Browser test pad", index: 0, mapping: "standard", connected: true,
        axes: [0,0,0,0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0, touched: false })) };
      (window as any).__testPad = pad;
      Object.defineProperty(navigator, "getGamepads", { value: () => [pad.connected ? pad : null] });
    });
    await page.goto("/?test");
    await page.locator("#skip-opening").click();
    await page.locator("#new-game").click();
    await expect(page.locator("#toast")).toContainText("Find Mara");
    const set = (button: number, down: boolean) => page.evaluate(([i, on]) => {
      (window as any).__testPad.buttons[i as number] = { pressed: on, value: on ? 1 : 0, touched: on };
    }, [button, down] as const);
    await set(0, true);
    const choice = page.getByText("I’ll find Iman. Keep everyone together.", { exact: true });
    await expect(choice).toBeVisible();
    await set(0, false);
    await choice.click();
    await page.getByText("Back to the facility", { exact: true }).click();
    await page.evaluate(() => { (window as any).__testPad.axes[0] = .85; });
    await expect.poll(() => page.evaluate(() => (window as any).__game.inputs.motion.speed)).toBeGreaterThan(0);
    // Reverse along the aisle just traversed so this assertion does not
    // depend on how many frames elapsed before the walk poll resolved.
    await page.evaluate(() => {
      const pad = (window as any).__testPad;
      pad.axes[0] = -.85;
      pad.buttons[5] = { pressed:true, value:1, touched:true };
    });
    await expect.poll(() => page.evaluate(() => (window as any).__game.inputs.motion.running)).toBe(true);
    await page.evaluate(() => { const pad = (window as any).__testPad; pad.axes[0] = 0; pad.connected = false; });
    await expect.poll(() => page.evaluate(() => (window as any).__game.inputs.motion.speed)).toBe(0);
    await set(5, false);
    await page.evaluate(() => { (window as any).__testPad.connected = true; });
    await page.waitForTimeout(180);
    await set(4, true);
    await expect(page.getByRole("heading", { name: "What you carry." })).toBeVisible();
    await set(4, false);
    await set(1, true);
    await expect(page.getByRole("heading", { name: "What you carry." })).toHaveCount(0);
  } finally { await page.close(); }
});
