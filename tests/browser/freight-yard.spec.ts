import { expect, test } from "@playwright/test";
import { startFresh } from "./title-controls";

test("walks from reception through the yard and raised shutter using the touch map", async ({ browser }) => {
  test.setTimeout(120_000);
  const page = await browser.newPage({hasTouch:true, viewport:{width:390,height:844}});
  try {
    await page.goto("http://127.0.0.1:4178/");
    await startFresh(page);
    for (const [floor,id,label] of [
      ["Campus Yard","apron","DELIVERY APRON"],
      ["First Floor","receiving","RECEIVING DOCK"],
    ]) {
      await page.locator("#map").tap();
      await page.getByRole("button",{name:floor,exact:true}).tap();
      await page.locator(`[data-room="${id}"]`).tap();
      await expect(page.locator("#location")).toHaveText(label,{timeout:60_000});
      await expect(page.locator("#world")).toHaveAttribute("data-walking","false",{timeout:30_000});
    }
  } finally {
    await page.close();
  }
});
