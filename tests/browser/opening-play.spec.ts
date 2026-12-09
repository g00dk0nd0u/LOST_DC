import { expect, test } from "@playwright/test";
import { startFresh } from "./title-controls";

test("touch New Game: signal Mara and power the spare rack cabinet", async ({browser},info) => {
  test.setTimeout(100_000);
  const context = await browser.newContext({viewport:{width:390,height:844}, isMobile:true, hasTouch:true});
  try {
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:4178/");
    await startFresh(page);
    const interact = page.locator("#interact");
    await interact.tap();
    await page.getByText("I’ll find Iman. Keep everyone together.",{exact:true}).tap();
    await page.getByText("Back to the facility",{exact:true}).tap();

    await page.locator("#map").tap();
    await page.locator("#mara-route").tap();
    await expect(interact).toContainText("SIGNAL MARA");
    await interact.tap();
    await expect(page.getByText("Mara knocked at Reception. Go!",{exact:true})).toBeVisible();
    await page.screenshot({path:info.outputPath("mara-crossing.png")});
    await page.locator("#map").tap();
    await page.locator("#rack-route").tap();
    await expect(interact).toContainText("RESET SPARE RACK",{timeout:35_000});

    const stick = (await page.locator("#stick").boundingBox())!;
    const touch = await context.newCDPSession(page);
    const x = stick.x+stick.width/2, y = stick.y+stick.height/2;
    await touch.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y}]});
    await touch.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:x+26,y:y+26}]});
    await expect(interact).toContainText("OPEN LIT CABINET",{timeout:8_000});
    await touch.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    await page.screenshot({path:info.outputPath("lit-rack.png")});
    await interact.tap();
    expect(await page.evaluate(()=>JSON.parse(localStorage.getItem("last-shift.save.v4")!).campaign.flags))
      .toContain("spare-rack-cabinet");
  } finally { await context.close(); }
});
