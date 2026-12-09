import { expect, test, type Page } from "@playwright/test";

async function font(page: Page, selector: string) {
  return page.locator(selector).first().evaluate(el => parseFloat(getComputedStyle(el).fontSize));
}

for (const [width, height] of [[1366, 768], [1920, 1080], [1024, 600]]) {
  test(`desktop text and layout remain readable at ${width}×${height}`, async ({ browser }, info) => {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: false });
    try {
      await page.goto("http://127.0.0.1:4178/");
      await expect(page.locator("#skip-opening")).toBeVisible();
      expect(await font(page, "#skip-opening")).toBeGreaterThanOrEqual(21);
      const title = (await page.locator(".title-card").boundingBox())!;
      expect(title.x).toBeGreaterThanOrEqual(0);
      expect(title.y).toBeGreaterThanOrEqual(0);
      expect(title.y + title.height).toBeLessThanOrEqual(height);
      await page.screenshot({ path: info.outputPath("desktop-title.png") });

      await page.locator("#skip-opening").click();
      await page.locator("#new-game").click();
      expect(await font(page, "#location")).toBeGreaterThanOrEqual(21);
      expect(await font(page, "#interact small")).toBeGreaterThanOrEqual(17);
      expect(await font(page, "#inventory span")).toBeGreaterThanOrEqual(21);
      expect(await font(page, ".shift-time")).toBeGreaterThanOrEqual(21);
      const world = (await page.locator("#world").boundingBox())!;
      expect(world.height).toBeGreaterThanOrEqual(height - 150);
      await page.screenshot({ path: info.outputPath("desktop-game.png") });

      await page.locator("#inventory").click();
      const pack = page.locator(".panel");
      await expect(pack).toBeVisible();
      expect(await font(page, ".panel h2")).toBeGreaterThanOrEqual(31);
      expect(await font(page, ".pack-list")).toBeGreaterThanOrEqual(21);
      await page.screenshot({ path: info.outputPath("desktop-pack.png") });
      await pack.locator(".close").click();

      await page.locator("#pause").click();
      await expect(page.locator("#resume")).toBeVisible();
      expect(await font(page, "#resume")).toBeGreaterThanOrEqual(21);
      expect(await font(page, '.menu-stack label')).toBeGreaterThanOrEqual(21);
      const panel = (await page.locator(".panel").boundingBox())!;
      expect(panel.y).toBeGreaterThanOrEqual(0);
      expect(panel.y + panel.height).toBeLessThanOrEqual(height);
      await page.screenshot({ path: info.outputPath("desktop-pause.png") });

      // Stress the rendered layout with long copy and active chase styling.
      // The open pause menu freezes simulation so it cannot overwrite the fixture.
      const boxes = await page.evaluate(() => {
        document.querySelector("#objective")!.textContent =
          "Find the missing contractor and report to reception after checking the back path through the equipment staging area.";
        const alert = document.querySelector<HTMLElement>("#alert")!;
        alert.classList.add("visible");
        alert.textContent = "RUN · The night patrol saw you crossing the equipment corridor.";
        const bounds = (selector: string) => {
          const r = document.querySelector(selector)!.getBoundingClientRect();
          return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, height: r.height };
        };
        const objective = bounds(".objective"), meters = bounds(".resource-hud");
        const calmLocation = bounds(".location"), centerAlert = bounds("#alert");
        document.body.classList.add("in-chase");
        return { objective, meters, calmLocation, centerAlert, chaseMeters: bounds(".resource-hud") };
      });
      expect(boxes.objective.height).toBeGreaterThan(64);
      expect(boxes.objective.bottom).toBeLessThan(boxes.meters.top);
      expect(boxes.calmLocation.right).toBeLessThan(boxes.centerAlert.left);
      expect(boxes.chaseMeters.right).toBeLessThan(boxes.centerAlert.left);
      expect(boxes.chaseMeters.top).toBeCloseTo(boxes.centerAlert.top, 0);
    } finally { await page.close(); }
  });
}

for (const viewport of [{ width: 390, height: 844 }, { width: 1366, height: 768 }]) {
  test(`touch keeps baseline text at ${viewport.width}×${viewport.height}`, async ({ browser }) => {
    const page = await browser.newPage({ viewport, hasTouch: true, isMobile: true });
    try {
      await page.goto("http://127.0.0.1:4178/");
      await page.locator("#skip-opening").tap();
      await page.locator("#new-game").tap();
      expect(await font(page, "#location")).toBe(11);
      expect(await font(page, "#interact small")).toBe(8);
      expect(await font(page, "#inventory span")).toBe(12);
      expect(await font(page, ".shift-time")).toBe(10);
    } finally { await page.close(); }
  });
}
