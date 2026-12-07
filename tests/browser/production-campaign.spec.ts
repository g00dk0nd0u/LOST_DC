import { startFresh, continueFromTitle } from "./title-controls";
import { test, expect, type Page, type BrowserContext } from "@playwright/test";

test.use({ actionTimeout: 12_000 });

const base = "http://127.0.0.1:4178/";
const input = {
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  isMobile: true,
} as const;

async function arrived(page: Page) {
  // The HUD follows the same input and navigation loop a player sees.
  await page.waitForTimeout(230);
  await expect(page.locator("#world")).toHaveAttribute(
    "data-walking",
    "false",
    { timeout: 36000 },
  );
}
async function map(page: Page) {
  const button = page.getByRole("button", { name: "Map", exact: false });
  const heading = page.getByRole("heading", { name: "Know your way back." });
  const snack = page.getByRole("button", { name: /OFFER SNACK/ });
  await expect(async () => {
    if (await heading.isVisible()) return;
    if (await snack.isVisible()) await snack.tap();
    await expect(page.locator("#alert")).not.toContainText("RUN", {
      timeout: 1500,
    });
    await button.tap();
    await expect(heading).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 20000 });
}
async function travel(page: Page, room: string, area = "First Floor") {
  for (let i = 0; i < 5; i++) {
    await map(page);
    await page.getByRole("button", { name: area, exact: true }).tap();
    const stop = page.locator(`[data-room="${room}"]`);
    if (await stop.isEnabled()) {
      await stop.tap();
      await arrived(page);
      return;
    }
    await page.getByRole("button", { name: "Walk to the stairs" }).tap();
    await arrived(page);
    await interact(page, /STAIRS|RECORD/);
  }
  throw new Error(`No public route to ${room}`);
}
async function interact(page: Page, label: RegExp) {
  await expect(page.locator("#interact")).toHaveText(label, { timeout: 21000 });
  await page.locator("#interact").tap();
}
async function scene(page: Page, room: string, choice: number, area?: string) {
  await travel(page, room, area);
  await interact(page, /CONTINUE STORY/);
  for (
    let i = 0;
    i < 3 && (await page.locator("#advance-experiment").isVisible());
    i++
  )
    await page.locator("#advance-experiment").tap();
  await page.locator(`[data-reply="${choice}"]`).tap();
  await page.locator("#campaign-continue").tap();
}
const endings = [
  [
    "Guide a convoy over the old road.",
    "roadside",
    "Campus Yard",
    "Room for One More",
    "convoy",
  ],
  [
    "Call the clinic helicopter.",
    "terrace",
    "Third Floor",
    "Weight and Balance",
    "air",
  ],
  [
    "Try a limited, witnessed restart.",
    "mechanical",
    "Second Floor",
    "Separate Circuits",
    "restart",
  ],
  [
    "Leave one island running and stay to listen.",
    "archive",
    "Underground",
    "A Place Between Words",
    "listen",
  ],
  [
    "End coordination and leave in small groups.",
    "reception",
    "First Floor",
    "The Walk Down",
    "partial",
  ],
] as const;

test("production campaign uses ordinary movement and saves all five earned endings", async ({
  browser,
}) => {
  test.setTimeout(850_000);
  const context = await browser.newContext(input);
  const branches: BrowserContext[] = [];
  const errors: string[] = [];
  const monitor = (page: Page) => {
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
  };
  const p = await context.newPage();
  monitor(p);
  const btn = (name: string) => p.getByRole("button", { name });
  try {
    await p.goto(base);
    console.info("Production route: Day 1");
    await startFresh(p);
    expect(await p.evaluate(() => Reflect.has(window, "__game"))).toBe(false);
    await interact(p, /TALK · MARA/);
    await btn("I’ll find Iman. Keep everyone together.").tap();
    await btn("Back to the facility").tap();
    await map(p);
    await btn("Walk to the relay aisle").tap();
    await arrived(p);
    await interact(p, /TAKE TILE/);
    await travel(p, "electrical");
    await interact(p, /TALK · IMAN/);
    await btn("Let’s restore the auxiliary link.").tap();
    for (const [signal, count] of [
      [1, 2],
      [2, 1],
      [3, 3],
    ])
      for (let i = 0; i < count; i++) await btn(`Cycle signal ${signal}`).tap();
    await btn("Send the link").tap();
    await btn("I’m heading back to Mara.").tap();
    await btn("Back to the facility").tap();
    await travel(p, "reception");
    await interact(p, /TALK · MARA/);
    await btn("Count the neighbors with us. We make room.").tap();
    await btn("Back to the facility").tap();
    await travel(p, "lounge");
    await interact(p, /TALK · ELI/);
    await btn("Sit down. Have soup together.").tap();
    await btn("End the shift").tap();
    await btn("Begin Day 2").tap();
    console.info("Production route: Day 2");
    await expect(p.locator("#party-members")).toHaveText("Eli · Ren · Mara");
    await p.reload();
    await continueFromTitle(p);
    await expect(p.locator("#world")).toHaveAttribute("data-party-size", "3");
    await scene(p, "carport", 0, "Campus Yard");
    await scene(p, "battery", 0, "Second Floor");
    await expect(p.locator("#location")).toContainText("2F");
    await expect(p.locator("#party-members")).toHaveText("Eli");
    await travel(p, "stores", "Second Floor");
    // The optional supplies interaction remains available after wrapping up a day.
    await interact(p, /SHARE SUPPLIES/);
    await btn("Put together a care package").tap();
    await interact(p, /NEXT DAY/);
    console.info("Production route: Day 3");
    await scene(p, "roadside", 0, "Campus Yard");
    await expect(p.locator("#party-members")).toHaveText("Jun · Arai · Eli");
    await expect(p.locator("#objective")).toContainText("meet Iman in the Staff Lounge");
    await travel(p, "lounge");
    await interact(p, /CONTINUE STORY/);
    await expect(p.getByText(/Jun helped me carry out a copy/)).toBeVisible();
    await btn("Borrow the trolley to move supplies.").tap();
    await btn("Back to the facility").tap();
    await scene(p, "generator", 0, "Campus Yard");
    await interact(p, /NEXT DAY/);
    console.info("Production route: Day 4");
    await scene(p, "client", 0, "Third Floor");
    await scene(p, "fiber", 0, "Third Floor");
    await interact(p, /NEXT DAY/);
    console.info("Production route: Day 5");
    await scene(p, "isolation", 0, "Underground");
    await scene(p, "archive", 0, "Underground");
    await scene(p, "bench", 0, "Remembered Lab");
    await interact(p, /NEXT DAY/);
    console.info("Production route: Day 6");
    await scene(p, "records", 0, "Remembered Lab");
    await scene(p, "archive", 1, "Underground");
    await p.reload();
    await continueFromTitle(p);
    await expect(p.locator("#location")).toContainText("UNDERGROUND ARCHIVE");
    await interact(p, /NEXT DAY/);
    console.info("Production route: Day 7");
    await scene(p, "isolation", 0, "Underground");
    await travel(p, "lounge");
    await p.getByRole("button", { name: "Pause game" }).tap();
    await btn("Save progress").tap();
    await btn("Resume shift").tap();
    const ballot = await context.storageState();
    for (const [choice, room, area, title, id] of endings) {
      const branch = await browser.newContext({
        ...input,
        storageState: ballot,
      });
      branches.push(branch);
      const q = await branch.newPage();
      monitor(q);
      await q.goto(base);
      await continueFromTitle(q);
      await interact(q, /CONTINUE STORY/);
      await q.getByRole("button", { name: choice, exact: true }).tap();
      await q.reload();
      await continueFromTitle(q);
      await expect(q.locator("#objective")).toContainText("finish your shift");
      await travel(q, room, area);
      await interact(q, /EPILOGUE/);
      await expect(q.getByRole("heading", { name: title })).toBeVisible();
      await q.screenshot({ path: `test-results/quality/ending-${id}.png` });
      await q.reload();
      await continueFromTitle(q);
      await expect(q.locator("#objective")).toContainText("Campaign complete");
      await expect(q.locator("#interact")).not.toContainText("EPILOGUE");
      await q.getByRole("button", { name: "Pause game" }).tap();
      await expect(q.locator("#build-id")).toContainText("M2.4");
      await q.getByRole("button", { name: "Revisit the ending" }).tap();
      await expect(q.getByRole("heading", { name: title })).toBeVisible();

      expect(
        await q.evaluate(
          () =>
            JSON.parse(localStorage.getItem("last-shift.save.v4")!).campaign
              .ending,
        ),
      ).toBe(id);
      await branch.close();
      branches.pop();
    }
    expect(errors).toEqual([]);
  } finally {
    for (const branch of branches) await branch.close();
    await context.close();
  }
});

test("Japanese SURVIVAL production save crosses fuel and reserve cutoffs", async ({
  browser,
}) => {
  for (const [elapsed, expected] of [
    [4318, /予備/],
    [4319 + 22 * 60, /停電/],
  ] as const) {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    try {
      const page = await context.newPage();
      // Boundary fixtures are separate from the ordinary-speed campaign above.
      await page.addInitScript((elapsed) => {
        if (sessionStorage.getItem("rc-boundary")) return;
        localStorage.setItem("lost-dc.language", "ja");
        localStorage.setItem(
          "last-shift.save.v3",
          JSON.stringify({
            version: 3,
            difficulty: "survival",
            checkpointTime: 0,
            relay: true,
            captures: 0,
            x: 5,
            z: 16,
            hp: 72,
            stamina: 100,
            battery: 55,
            night: false,
            elapsed,
            stage: 4,
            trust: 0,
            choice: "team",
            recovered: true,
            nvUsed: false,
            found: [],
            inventory: [],
            history: [],
            fuel: Math.max(0, 4320 - elapsed) / 60,
            campaign: {
              day: 5,
              beat: 0,
              flags: ["reserve-cool"],
              ending: null,
              finished: false,
              food: 70,
              fatigue: 22,
            },
          }),
        );
        sessionStorage.setItem("rc-boundary", "1");
      }, elapsed);
      await page.goto(base);
      await continueFromTitle(page);
      await expect(page.locator("html")).toHaveAttribute("lang", "ja");
      await expect(page.locator("#fuel")).toHaveText(expected, {
        timeout: 12000,
      });
      await page.reload();
      await continueFromTitle(page);
      await expect(page.locator("#fuel")).toHaveText(expected, {
        timeout: 12000,
      });
      await page.locator("#pause").tap();
      await expect(page.locator("#difficulty")).toHaveValue("survival");
    } finally {
      await context.close();
    }
  }
});

test("SURVIVAL capture and checkpoint recovery in the production game", async ({
  browser,
}) => {
  const context = await browser.newContext(input);
  try {
    const p = await context.newPage();
    await p.addInitScript(() => {
      if (localStorage.getItem("last-shift.save.v3")) return;
      localStorage.setItem(
        "last-shift.save.v3",
        JSON.stringify({
          version: 3,
          difficulty: "survival",
          checkpointTime: 0,
          relay: false,
          captures: 0,
          x: 15,
          z: 11,
          hp: 1,
          stamina: 100,
          battery: 50,
          night: false,
          elapsed: 20,
          stage: 1,
          trust: 0,
          choice: "",
          recovered: false,
          nvUsed: false,
          found: [],
          inventory: [],
          history: [],
          fuel: 71.66,
          campaign: {
            day: 1,
            beat: 0,
            flags: [],
            ending: null,
            finished: false,
            food: 100,
            fatigue: 0,
          },
        }),
      );
    });
    await p.goto(base);
    await continueFromTitle(p);
    await expect(p.getByRole("heading", { name: "Tagged!" })).toBeVisible({
      timeout: 21000,
    });
    await p.getByRole("button", { name: "Retry from checkpoint" }).tap();
    await expect(p.locator("#location")).toHaveText("RECEPTION");
    await expect(p.locator("#hp")).not.toHaveText("1");
    await p.reload();
    await continueFromTitle(p);
    await expect(p.locator("#objective")).toContainText("relay");
    await expect(p.getByRole("heading", { name: "Tagged!" })).toHaveCount(0);
  } finally {
    await context.close();
  }
});

test("a failed ambience fetch retries at the same level after cooldown", async ({ browser }) => {
  const context = await browser.newContext(input);
  try {
    const p = await context.newPage();
    let attempts = 0;
    await p.route("**/audio/rain-roof.m4a", async (route) => {
      attempts++;
      if (attempts === 1) await route.fulfill({ status: 503, body: "Temporary" });
      else await route.continue();
    });
    await p.goto(base);
    await p.locator("#title-settings").tap();
    await p.locator("#opening-sound").tap();
    await p.locator("#title-settings-done").tap();
    await startFresh(p);
    await expect.poll(() => attempts).toBe(1);
    await p.waitForTimeout(1500);
    expect(attempts).toBe(1);
    await expect.poll(() => attempts, { timeout: 7000 }).toBe(2);
    await p.waitForTimeout(300);
    expect(attempts).toBe(2);
  } finally {
    await context.close();
  }
});

test("finds a first-aid kit in the workshop and uses it from Pack", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try {
    const p = await context.newPage();
    await p.addInitScript(() => {
      if (localStorage.getItem("last-shift.save.v4")) return;
      localStorage.setItem("last-shift.save.v3", JSON.stringify({
        version: 3, difficulty: "story", x: 71, z: 13, stage: 4,
        elapsed: 100, checkpointTime: 0, fuel: 70, relay: true, captures: 0,
        hp: 49, stamina: 100, battery: 35, night: false, trust: 2,
        recovered: true, nvUsed: false, choice: "neighbors", found: [], inventory: [], history: [],
        campaign: { day: 2, beat: 1, ending: null, finished: false, flags: [], food: 85, fatigue: 0 },
      }));
    });
    await p.goto(base);
    await continueFromTitle(p);
    await expect(p.locator("#party-members")).toHaveText("Eli · Iman · Ren");
    await p.locator("#inventory").tap();
    await p.getByRole("button", { name: "First-aid cabinet" }).tap();
    await p.locator("#take-discovery").tap();
    await expect(p.locator("#rpg-event")).toContainText("Found · Pocket first aid");
    await p.locator("#inventory").tap();
    await p.locator(".pack-list li").filter({ hasText: "Pocket first aid" }).getByRole("button", { name: "Use" }).tap();
    await expect(p.locator("#hp")).toHaveText("77");
    await p.reload();
    await continueFromTitle(p);
    await expect(p.locator("#hp")).toHaveText("77");
    await expect(p.locator("#party-members")).toHaveText("Eli · Iman · Ren");
    await p.locator("#inventory").tap();
    await expect(p.getByRole("button", { name: "First-aid cabinet" })).toHaveCount(0);
    await expect(p.locator(".pack-list")).not.toContainText("Pocket first aid");
  } finally {
    await context.close();
  }
});

test("the party clears pursuit by following the player into Reception", async ({ browser }) => {
  const context = await browser.newContext(input);
  try {
    const p = await context.newPage();
    await p.addInitScript(() => {
      localStorage.setItem("last-shift.save.v3", JSON.stringify({
        version: 3, difficulty: "story", x: 5.91, z: 11.0, stage: 2,
        elapsed: 55, checkpointTime: 0, fuel: 71.1, relay: true, captures: 0,
        hp: 93, stamina: 100, battery: 80, night: false, trust: 2,
        recovered: false, nvUsed: false, choice: "", found: ["reception"], inventory: [], history: [],
        campaign: { day: 1, beat: 0, ending: null, finished: false, flags: [], food: 100, fatigue: 0 },
      }));
    });
    await p.goto(base);
    await continueFromTitle(p);
    await expect(p.locator("#world")).toHaveAttribute("data-party-size", "2");
    await expect(p.locator("#alert")).toContainText("RUN", { timeout: 28_000 });
    const touch = await context.newCDPSession(p);
    const stick = (await p.locator("#stick").boundingBox())!;
    const x = stick.x + stick.width / 2, y = stick.y + stick.height / 2;
    try {
      await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ id: 1, x, y }] });
      await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ id: 1, x: x + 25, y: y - 25 }] });
      await expect(p.locator("#location")).toHaveText("RECEPTION", { timeout: 3500 });
      await p.waitForTimeout(900);
    } finally {
      await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await touch.detach();
    }
    await expect(p.locator("#rpg-event")).toContainText("Everybody made it");
    await expect(p.locator("#party-members")).toHaveText("Iman · Ren");
    await expect(p.getByRole("heading", { name: "Tagged!" })).toHaveCount(0);
  } finally {
    await context.close();
  }
});
