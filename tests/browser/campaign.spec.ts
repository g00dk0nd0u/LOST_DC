import { startFresh, continueFromTitle } from "./title-controls";
import { test, expect, type Page } from "@playwright/test";

async function walk(page: Page) {
  expect(
    await page.evaluate(() => {
      const g = (window as any).__game;
      for (let i = 0; i < 4200 && g.path.length && !g.failure; i++)
        g.step(1 / 30);
      return !g.path.length && !g.failure;
    }),
  ).toBe(true);
}

async function travel(page: Page, room: string, area?: string) {
  for (let stairs = 0; stairs < 5; stairs++) {
    await page.getByRole("button", { name: "Map", exact: false }).tap();
    if (area) await page.getByRole("button", { name: area, exact: true }).tap();
    const stop = page.locator(`[data-room="${room}"]`);
    if (await stop.isEnabled()) {
      await stop.tap();
      await walk(page);
      return;
    }
    await page.getByRole("button", { name: "Walk to the stairs" }).tap();
    await walk(page);
    await expect(page.locator("#interact")).toHaveText(/STAIRS|RECORD/);
    await page.locator("#interact").tap();
  }
  throw new Error(`No route to ${room}`);
}
async function interact(p: Page, label: RegExp) {
  const button = p.locator("#interact");
  await expect(button).toHaveText(label);
  await button.tap();
  // This accelerated narrative test deliberately shields the player. Advancing a
  // chapter creates a fresh chase, so reapply the fixture after each dawn.
  if (label.source === "NEXT DAY")
    await p.evaluate(() => { (window as any).__game.chase.shield = 1200; });
}
async function task(
  p: Page,
  room: string,
  reply: number,
  area?: string,
  capture?: number,
) {
  await travel(p, room, area);
  if (capture)
    await p.screenshot({ path: `test-results/campaign/world-${capture}.png` });
  await interact(p, /CONTINUE STORY/);
  if (capture)
    await p.screenshot({ path: `test-results/campaign/day-${capture}.png` });
  for (
    let i = 0;
    i < 3 && (await p.locator("#advance-experiment").isVisible());
    i++
  )
    await p.locator("#advance-experiment").tap();
  await p.locator(`[data-reply="${reply}"]`).tap();
  await p.locator("#campaign-continue").tap();
}

test("touch campaign from blackout to two distinct endings", async ({
  browser,
}) => {
  test.setTimeout(420_000);
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true,
    ...(process.env.M2_CAPTURE
      ? {
          recordVideo: {
            dir: process.env.M2_CAPTURE,
            size: { width: 844, height: 390 },
          },
        }
      : {}),
  });
  try {
    const p = await context.newPage();
    const errors: string[] = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await p.goto("/?test=1");
    await p.screenshot({ path: "test-results/campaign/day-1.png" });
    await expect(p.getByRole("dialog")).not.toContainText("Ethan");
    await startFresh(p);
    await interact(p, /TALK · MARA/);
    await p
      .getByRole("button", { name: "I’ll find Iman. Keep everyone together." })
      .tap();
    await p.getByRole("button", { name: "Back to the facility" }).tap();
    await p.evaluate(() => {
      (window as any).__game.chase.shield = 1200;
    });
    await travel(p, "hall");
    await p.evaluate(() => (window as any).__game.walkTo(32.5, 3.5));
    await walk(p);
    await interact(p, /TAKE TILE/);
    await travel(p, "electrical");
    await interact(p, /TALK · IMAN/);
    await p
      .getByRole("button", { name: "Let’s restore the auxiliary link." })
      .tap();
    for (const [signal, count] of [
      [1, 2],
      [2, 1],
      [3, 3],
    ])
      for (let i = 0; i < count; i++)
        await p.getByRole("button", { name: `Cycle signal ${signal}` }).tap();
    await p.getByRole("button", { name: "Send the link" }).tap();
    await p.getByRole("button", { name: "I’m heading back to Mara." }).tap();
    await p.getByRole("button", { name: "Back to the facility" }).tap();
    await travel(p, "reception");
    await interact(p, /TALK · MARA/);
    await p
      .getByRole("button", {
        name: "Count the neighbors with us. We make room.",
      })
      .tap();
    await p.getByRole("button", { name: "Back to the facility" }).tap();
    await travel(p, "lounge");
    await interact(p, /TALK · ELI/);
    await p
      .getByRole("button", { name: "Sit down. Have soup together." })
      .tap();
    await p.getByRole("button", { name: "End the shift" }).tap();
    await p.getByRole("button", { name: "Begin Day 2" }).tap();
    await p.evaluate(() => { (window as any).__game.chase.shield = 1200; });
    await task(p, "carport", 0, "Campus Yard", 2);
    await task(p, "battery", 0, "Second Floor");
    await interact(p, /NEXT DAY/);
    await task(p, "roadside", 0, "Campus Yard", 3);
    await task(p, "hall", 0, "First Floor");
    await task(p, "generator", 0, "Campus Yard");
    await interact(p, /NEXT DAY/);
    await task(p, "client", 0, "Third Floor", 4);
    await task(p, "fiber", 0, "Third Floor");
    await interact(p, /NEXT DAY/);
    await task(p, "isolation", 0, "Underground");
    await task(p, "archive", 0, "Underground");
    await task(p, "bench", 0, "Remembered Lab", 5);
    await p.locator("#language").tap();
    await expect(p.locator("html")).toHaveAttribute("lang", "ja");
    await expect(p.locator("#objective")).toContainText("翌日");
    await p.locator("#language").tap();
    await interact(p, /NEXT DAY/);
    await task(p, "records", 0, "Remembered Lab", 6);
    await task(p, "archive", 1, "Underground");
    await interact(p, /NEXT DAY/);
    await task(p, "isolation", 0, "Underground", 7);
    await p.reload();
    await continueFromTitle(p);
    await expect(p.locator("#objective")).toContainText("Staff Lounge");
    await p.evaluate(() => {
      (window as any).__game.chase.shield = 1200;
    });
    await travel(p, "lounge", "First Floor");
    await p.evaluate(() => (window as any).__game.persist());
    const save = await p.evaluate(() =>
      localStorage.getItem("last-shift.save.v4")!,
    );
    await interact(p, /CONTINUE STORY/);
    await p
      .getByRole("button", { name: "Guide a convoy over the old road." })
      .tap();
    await travel(p, "roadside", "Campus Yard");
    await interact(p, /EPILOGUE/);
    await expect(
      p.getByRole("heading", { name: "Room for One More" }),
    ).toBeVisible();
    await p.screenshot({ path: "test-results/campaign/ending-convoy.png" });
    // Seed a new document with the pre-decision save.
    await p.goto("about:blank");
    await p.addInitScript((save) => {
      if (location.protocol === "http:")
        localStorage.setItem("last-shift.save.v4", save);
    }, save);
    await p.goto("/?test=1");
    await continueFromTitle(p);
    await interact(p, /CONTINUE STORY/);
    await p
      .getByRole("button", {
        name: "Leave one island running and stay to listen.",
      })
      .tap();
    await travel(p, "archive", "Underground");
    await interact(p, /EPILOGUE/);
    await expect(
      p.getByRole("heading", { name: "A Place Between Words" }),
    ).toBeVisible();
    await p.screenshot({ path: "test-results/campaign/ending-listen.png" });
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
