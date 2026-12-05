import { test, expect, type Page } from "@playwright/test";
const sizes = [
  [390, 844],
  [844, 390],
  [430, 932],
  [932, 430],
  [1366, 768],
];
async function begin(p: Page) {
  await p.goto("/?test=1");
  await p.getByRole("button", { name: "Begin the last shift" }).click();
}
async function gotoRoom(p: Page, id: string) {
  await p.getByRole("button", { name: /Map/ }).click();
  await p.locator(`[data-room="${id}"]`).click();
  await p.waitForFunction(
    () => !(window as any).__game.path.length,
    {},
    { timeout: 25000 },
  );
}
for (const [width, height] of sizes)
  test(`touch-only chapter ${width}x${height}`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width, height },
      hasTouch: true,
      isMobile: true,
    });
    const p = await context.newPage();
    const errors: string[] = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`);
    });
    await begin(p);
    await p.getByRole("button", { name: /TALK · MARA/ }).tap();
    await p
      .getByRole("button", { name: "I’ll find Iman. Keep everyone together." })
      .tap();
    await p.getByRole("button", { name: "Back to the facility" }).tap();
    await expect(p.locator("#objective")).toContainText("Restore");
    await p.getByRole("button", { name: "Toggle night vision" }).tap();
    const battery = await p.evaluate(
      () => (window as any).__game.state.battery,
    );
    await p.waitForTimeout(700);
    expect(
      await p.evaluate(() => (window as any).__game.state.battery),
    ).toBeLessThan(battery);
    await p.getByRole("button", { name: "Toggle night vision" }).tap();
    // Exercise real collision-aware navigation. Advance simulation in bounded increments to keep the viewport sweep fast.
    await p.getByRole("button", { name: /Map/ }).tap();
    await p.locator('[data-room="electrical"]').tap();
    await p.evaluate(() => {
      const g = (window as any).__game;
      for (let i = 0; i < 2000 && g.path.length; i++) g.step(1 / 30);
    });
    expect(await p.evaluate(() => (window as any).__game.path.length)).toBe(0);
    await p.getByRole("button", { name: /TALK · IMAN/ }).tap();
    await p
      .getByRole("button", { name: "Let’s restore the auxiliary link." })
      .tap();
    for (let i = 0; i < 2; i++)
      await p.getByRole("button", { name: "Cycle signal 1" }).tap();
    await p.getByRole("button", { name: "Cycle signal 2" }).tap();
    for (let i = 0; i < 3; i++)
      await p.getByRole("button", { name: "Cycle signal 3" }).tap();
    await p.getByRole("button", { name: "Send the link" }).tap();
    await p.getByRole("button", { name: "I’m heading back to Mara." }).tap();
    await p.getByRole("button", { name: "Back to the facility" }).tap();
    await p.getByRole("button", { name: /Map/ }).tap();
    await p.locator('[data-room="reception"]').tap();
    await p.evaluate(() => {
      const g = (window as any).__game;
      for (let i = 0; i < 2000 && g.path.length; i++) g.step(1 / 30);
    });
    await p.getByRole("button", { name: /TALK · MARA/ }).tap();
    await p
      .getByRole("button", {
        name: "Count the neighbors with us. We make room.",
      })
      .tap();
    await p.getByRole("button", { name: "Back to the facility" }).tap();
    expect(await p.evaluate(() => (window as any).__game.state.trust)).toBe(2);
    await p.getByRole("button", { name: /Map/ }).tap();
    await p.locator('[data-room="lounge"]').tap();
    await p.evaluate(() => {
      const g = (window as any).__game;
      for (let i = 0; i < 2000 && g.path.length; i++) g.step(1 / 30);
    });
    await p.getByRole("button", { name: /TALK · ELI/ }).tap();
    await p
      .getByRole("button", { name: "Sit down. Have soup together." })
      .tap();
    await p.getByRole("button", { name: "End the shift" }).tap();
    await expect(
      p.getByRole("heading", { name: "A little light.", exact: true }),
    ).toBeVisible();
    expect(await p.evaluate(() => (window as any).__game.state.hp)).toBe(100);
    await p.getByRole("button", { name: "Stay a little longer" }).tap();
    await p.reload();
    await expect(p.locator("#objective")).toContainText("Chapter complete");
    expect(await p.evaluate(() => (window as any).__game.state.choice)).toBe(
      "neighbors",
    );
    await p.waitForTimeout(3800);
    await p.screenshot({ path: `docs/gameplay-${width}x${height}.png` });
    expect(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    expect(errors).toEqual([]);
    await context.close();
  });
test("joystick touch, collision, pursuit and inactivity", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const p = await context.newPage();
  await begin(p);
  const start = await p.evaluate(() => (window as any).__game.state.x);
  const box = await p.locator("#stick").boundingBox();
  const cdp = await context.newCDPSession(p);
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: box!.x + 48, y: box!.y + 48 }],
  });
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: [{ x: box!.x + 78, y: box!.y + 48 }],
  });
  await p.waitForTimeout(500);
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  expect(await p.evaluate(() => (window as any).__game.state.x)).not.toBe(
    start,
  );
  await p.evaluate(() => {
    const g = (window as any).__game;
    g.setState({ x: 19, z: 11 });
    for (let i = 0; i < 40; i++) g.step(0.05);
  });
  expect(await p.evaluate(() => (window as any).__game.guard.mode)).toBe(
    "pursuit",
  );
  await p.getByRole("button", { name: "Pause game" }).click();
  const elapsed = await p.evaluate(() => (window as any).__game.state.elapsed);
  await p.waitForTimeout(500);
  expect(await p.evaluate(() => (window as any).__game.state.elapsed)).toBe(
    elapsed,
  );
  await p.getByRole("button", { name: "Resume shift" }).tap();
  await p.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  const hiddenTime = await p.evaluate(
    () => (window as any).__game.state.elapsed,
  );
  await p.waitForTimeout(300);
  expect(await p.evaluate(() => (window as any).__game.state.elapsed)).toBe(
    hiddenTime,
  );
  await context.close();
});
