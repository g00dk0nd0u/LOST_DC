import { expect, test } from "@playwright/test";
import { startFresh } from "./title-controls";

test("touch New Game: signal Mara, solve the patch trainer and power the spare rack cabinet", async ({browser},info) => {
  test.setTimeout(100_000);
  const context = await browser.newContext({viewport:{width:390,height:844}, isMobile:true, hasTouch:true});
  try {
    const page = await context.newPage();
    await page.goto("/?test");
    await startFresh(page);
    const interact = page.locator("#interact");
    await interact.tap();
    await page.getByText("I’ll find Iman. Keep everyone together.",{exact:true}).tap();
    await page.getByText("Back to the facility",{exact:true}).tap();
    // Validate the push and navigation controls without a random pursuit
    // turning off the map. The production Survival test below runs unshielded.
    await page.evaluate(() => { (window as any).__game.chase.shield = 100; });

    await page.locator("#map").tap();
    await page.locator("#mara-route").tap();
    await expect(interact).toContainText("SIGNAL MARA");
    await interact.tap();
    await expect(page.locator("#rpg-event")).toContainText("Mara knocked at Reception. Go!",{timeout:12_000});
    await page.screenshot({path:info.outputPath("mara-crossing.png")});
    await page.locator("#map").tap();
    await page.locator("#patch-route").tap();
    await expect(interact).toContainText("PATCH TRAINER",{timeout:25_000});
    await interact.tap();
    const patch = (name: string) => page.getByRole("button",{name,exact:true});
    await patch("Triangle").tap();
    await expect(page.locator("#patch-progress")).toContainText("Try again");
    await patch("Square").tap();
    await patch("Circle").tap();
    await patch("Triangle").tap();
    expect(await page.evaluate(()=>JSON.parse(localStorage.getItem("last-shift.save.v4")!).inventory))
      .toContain("Pocket radio");
    await page.locator("#map").tap();
    await page.locator("#rack-route").tap();
    await expect(page.locator("#world")).toHaveAttribute("data-walking","true");
    await expect(page.locator("#world")).toHaveAttribute("data-walking","false",{timeout:25_000});
    await expect(interact).toContainText("RESET BOTH RACKS",{timeout:35_000});

    const stick = (await page.locator("#stick").boundingBox())!;
    const touch = await context.newCDPSession(page);
    const x = stick.x+stick.width/2, y = stick.y+stick.height/2;
    await touch.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y}]});
    await touch.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:x+26,y:y+26}]});
    await expect(page.locator("#toast")).toContainText("A1 docked. One rack remains.",{timeout:8_000});
    await touch.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    await expect(interact).not.toContainText("OPEN LIT CABINET");
    await page.locator("#map").tap();
    await page.locator("#rack-route-two").tap();
    await expect(page.locator("#world")).toHaveAttribute("data-walking","true");
    await expect(page.locator("#world")).toHaveAttribute("data-walking","false",{timeout:15_000});
    await expect(interact).toContainText("RESET BOTH RACKS");
    await touch.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y}]});
    await touch.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:x-26,y:y-26}]});
    await expect(interact).toContainText("OPEN LIT CABINET",{timeout:8_000});
    await touch.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    await page.screenshot({path:info.outputPath("lit-rack-pair.png")});
    const powered = await page.evaluate(()=>JSON.parse(localStorage.getItem("last-shift.save.v4")!).campaign.flags);
    expect(powered).toContain("spare-rack-powered");
    expect(powered).not.toContain("spare-rack-cabinet");
    await interact.tap();
    expect(await page.evaluate(()=>JSON.parse(localStorage.getItem("last-shift.save.v4")!).campaign.flags))
      .toContain("spare-rack-cabinet");
    expect(await page.evaluate(()=>JSON.parse(localStorage.getItem("last-shift.save.v4")!).inventory))
      .toContain("Flash beacon");
  } finally { await context.close(); }
});

test("default Survival reaches the Day 1 relay from New Game using touch", async ({browser},info) => {
  test.setTimeout(75_000);
  const context = await browser.newContext({viewport:{width:844,height:390}, isMobile:true, hasTouch:true});
  try {
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:4178/");
    await startFresh(page,"default");
    await page.locator("#interact").tap();
    await page.getByText("I’ll find Iman. Keep everyone together.",{exact:true}).tap();
    await page.getByText("Back to the facility",{exact:true}).tap();
    await page.locator("#map").tap();
    await page.locator("#mara-route").tap();
    await expect(page.locator("#interact")).toContainText("SIGNAL MARA");
    await page.locator("#interact").tap();
    await expect(page.locator("#rpg-event")).toContainText("Mara knocked at Reception. Go!",{timeout:12_000});
    await page.locator("#map").tap();
    await page.locator("#relay-route").tap();
    await expect(page.locator("#interact")).toContainText("TAKE TILE",{timeout:28_000});
    await page.locator("#interact").tap();
    const save = await page.evaluate(()=>JSON.parse(localStorage.getItem("last-shift.save.v4")!));
    expect(save.difficulty).toBe("survival");
    expect(save.relay).toBe(true);
    await page.screenshot({path:info.outputPath("survival-relay.png")});
  } finally { await context.close(); }
});
