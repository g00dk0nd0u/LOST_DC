import { expect, test } from "@playwright/test";
import { startFresh } from "./title-controls";

for (const width of [390,844]) for (const language of ["en","ja"]) {
  test(`floor plan touch controls ${width}px ${language}`, async ({browser}, info) => {
    const page = await browser.newPage({viewport:{width,height:width===390?844:390},hasTouch:true,isMobile:true});
    try {
      await page.goto("http://127.0.0.1:4178/");
      await startFresh(page);
      await page.locator("#interact").tap();
      await page.getByText("I’ll find Iman. Keep everyone together.",{exact:true}).tap();
      await page.getByText("Back to the facility",{exact:true}).tap();
      if (language==="ja") await page.getByRole("button",{name:"Language",exact:true}).tap();
      await page.locator("#map").tap();
      await page.locator("#open-floor-detail").tap();
      const sheet = page.locator("dialog.floor-detail");
      await expect(sheet).toBeVisible();
      await expect(sheet.locator("footer")).toContainText(language==="ja"?"データホールA":"Data Hall A");
      await page.screenshot({path:info.outputPath("floor-overview.png")});
      await sheet.locator("[data-zoom]").tap();
      await expect(sheet.locator("[data-zoom]")).toHaveAttribute("aria-pressed","true");

      const label = sheet.locator("svg text").filter({hasText:/^A$/});
      await label.tap();
      await expect(sheet.locator("output")).toHaveText(language==="ja"?"データホールA":"Data Hall A");
      expect(await label.evaluate(el=>el.getBoundingClientRect().height)).toBeGreaterThan(18);
      await page.screenshot({path:info.outputPath("floor-detail.png")});
      await sheet.locator("[data-zoom]").tap();
      await expect(sheet.locator("[data-zoom]")).toHaveAttribute("aria-pressed","false");
      await sheet.locator("[data-back]").tap();
      await expect(page.locator("#open-floor-detail")).toBeVisible();
      await page.locator("#open-floor-detail").tap();
      await sheet.locator("[data-play]").tap();
      await expect(sheet).toHaveCount(0);
      await expect(page.locator("#world")).toHaveAttribute("data-walking","false");
      await page.locator("#map").tap();
      await page.locator("#open-floor-detail").tap();
      await label.tap();
      await sheet.locator("[data-go]").tap();
      await expect(sheet).toHaveCount(0);
      await expect(page.locator("#world")).toHaveAttribute("data-walking","true");
    } finally { await page.close(); }
  });
}
