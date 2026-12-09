import { expect, test } from "@playwright/test";
import { startFresh } from "./title-controls";

for (const [width, height] of [[320, 640], [390, 844], [844, 390], [430, 932], [932, 430], [1366, 768]]) {
  test(`right stick and left actions are reachable at ${width}×${height}`, async ({ browser }, info) => {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true });
    try {
      const page = await context.newPage();
      await page.goto("http://127.0.0.1:4178/");
      await startFresh(page, "default");
      const world = page.locator("#world");
      await expect(world).toBeVisible();
      const stick = (await page.locator("#stick").boundingBox())!;
      const interact = (await page.locator("#interact").boundingBox())!;
      const run = (await page.locator("#sprint").boundingBox())!;
      const vision = (await page.locator("#night").boundingBox())!;
      expect(run.x + run.width).toBeLessThanOrEqual(interact.x);
      expect(interact.x + interact.width).toBeLessThanOrEqual(vision.x);
      expect(vision.x + vision.width).toBeLessThan(stick.x);
      expect(run.width).toBeGreaterThanOrEqual(60);
      expect(run.height).toBeGreaterThanOrEqual(60);
      expect(stick.x).toBeGreaterThan(width / 2);
      expect(stick.x + stick.width).toBeLessThan(width);
      await page.screenshot({ path: info.outputPath("right-hand-controls.png") });

      // A real touch on the left still opens the opening conversation.
      await page.locator("#interact").tap();
      await expect(page.getByText("I’ll find Iman. Keep everyone together.", { exact: true })).toBeVisible();
      await page.getByText("I’ll find Iman. Keep everyone together.", { exact: true }).tap();
      await page.getByText("Back to the facility", { exact: true }).tap();

      // A right-side drag moves the stick; release resets the control.
      const touch = await context.newCDPSession(page);
      const x = stick.x + stick.width / 2, y = stick.y + stick.height / 2;
      const thumb = page.locator("#thumb");
      const sprint = { x: run.x + 5, y: run.y + run.height / 2, id: 1 };
      const move = { x, y, id: 2 };
      await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [move] });
      await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [move, sprint] });
      await expect(page.locator("#sprint")).toHaveClass(/held/);
      await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ ...move, y: y - 24 }, sprint] });
      await expect(thumb).toHaveCSS("transform", /^matrix\(/);
      await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await expect(thumb).toHaveCSS("transform", "none");
      await expect(page.locator("#sprint")).not.toHaveClass(/held/);
    } finally { await context.close(); }
  });
}
