import { expect, test } from "@playwright/test";
import { startFresh } from "./title-controls";

test("return Mara's favor with the two-step Operations crossover", async ({browser},info) => {
  test.setTimeout(140_000);
  const context = await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  try {
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:4178/");
    await startFresh(page);
    const interact = page.locator("#interact");
    const map = page.locator("#map");
    await interact.tap();
    await page.getByText("I’ll find Iman. Keep everyone together.",{exact:true}).tap();
    await page.getByText("Back to the facility",{exact:true}).tap();
    await map.tap();
    await page.locator("#mara-route").tap();
    await expect(interact).toContainText("SIGNAL MARA");
    await interact.tap();
    await expect(page.locator("#rpg-event")).toContainText("Mara knocked at Reception. Go!",{timeout:12_000});
    await map.tap();
    await page.locator("#crossover-route").tap();
    await expect(interact).toContainText("HELP MARA CROSS",{timeout:16_000});
    await interact.tap();
    await page.locator("#crossover-release").tap();
    await expect(page.locator("#crossover-status")).toHaveText("Light the guide first.");
    await page.locator("#crossover-lamp").tap();
    await expect(page.locator("#crossover-lamp")).toHaveAttribute("aria-pressed","true");
    await page.locator("#crossover-release").tap();
    await expect(page.locator("#toast")).toContainText("Mara crossed and handed you a spare cell.",{timeout:12_000});
    const save = await page.evaluate(()=>JSON.parse(localStorage.getItem("last-shift.save.v4")!));
    expect(save.campaign.flags).toContain("mara-service-crossing");
    expect(save.stage).toBe(1);
    expect(save.relay).toBe(false);
    await page.screenshot({path:info.outputPath("mara-crossed.png")});
  } finally { await context.close(); }
});
