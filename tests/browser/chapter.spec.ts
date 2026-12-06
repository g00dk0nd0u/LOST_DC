import { startFresh, continueFromTitle } from "./title-controls";
import { test, expect, type Page } from "@playwright/test";

const sizes = [
  [390, 844],
  [844, 390],
  [430, 932],
  [932, 430],
  [1366, 768],
];
async function begin(page: Page) {
  await page.goto("/?test=1");
  await startFresh(page);
}
async function briefing(page: Page) {
  await page.getByRole("button", { name: /TALK · MARA/ }).tap();
  await page
    .getByRole("button", { name: "I’ll find Iman. Keep everyone together." })
    .tap();
  await page.getByRole("button", { name: "Back to the facility" }).tap();
}
async function runRoute(page: Page) {
  const reached = await page.evaluate(() => {
    const g = (window as any).__game;
    for (let i = 0; i < 1750 && g.path.length && !g.failure; i++)
      g.step(1 / 30);
    return !g.path.length && !g.failure;
  });
  expect(reached).toBe(true);
}
async function mapWalk(page: Page, room: string) {
  await page.getByRole("button", { name: /Map/ }).tap();
  await page.locator(`[data-room="${room}"]`).tap();
  await runRoute(page);
}
function errorsOn(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`);
  });
  return errors;
}

for (const [width, height] of sizes)
  test(`touch-only chapter ${width}x${height}`, async ({ browser }) => {
    test.setTimeout(90_000);
    const context = await browser.newContext({
      viewport: { width, height },
      hasTouch: true,
      isMobile: true,
    });
    try {
      const p = await context.newPage(),
        errors = errorsOn(p);
      await begin(p);
      await briefing(p);
      await expect(p.locator("#objective")).toContainText("Restore");
      await p.getByRole("button", { name: "Toggle night vision" }).tap();
      await expect(p.locator("body")).toHaveClass(/night/);
      const battery = await p.evaluate(
        () => (window as any).__game.state.battery,
      );
      await p.waitForTimeout(750);
      expect(
        await p.evaluate(() => (window as any).__game.state.battery),
      ).toBeLessThan(battery);
      await p.getByRole("button", { name: "Toggle night vision" }).tap();
      // These repeated layout passes isolate story reachability. Live pursuit and
      // recovery are exercised separately without the grace window.
      await p.evaluate(() => {
        (window as any).__game.chase.shield = 120;
      });
      await mapWalk(p, "hall");
      await p.evaluate(() => {
        (window as any).__game.walkTo(32.5, 3.5);
      });
      await runRoute(p);
      await p.getByRole("button", { name: /TAKE TILE/ }).tap();
      await mapWalk(p, "electrical");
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
      await mapWalk(p, "reception");
      await p.getByRole("button", { name: /TALK · MARA/ }).tap();
      await p
        .getByRole("button", {
          name: "Count the neighbors with us. We make room.",
        })
        .tap();
      await p.getByRole("button", { name: "Back to the facility" }).tap();
      expect(await p.evaluate(() => (window as any).__game.state.trust)).toBe(
        2,
      );
      await mapWalk(p, "lounge");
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
      await continueFromTitle(p);
      await expect(p.locator("#objective")).toContainText("Chapter complete");
      expect(await p.evaluate(() => (window as any).__game.state.choice)).toBe(
        "neighbors",
      );
      await expect(p.locator(".game-shell")).toBeVisible();
      expect(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      await p.screenshot({
        path: `test-results/viewports/${width}x${height}.png`,
      });
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("multitouch move and run cancels both gestures and interrupts an auto-route", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  try {
    const p = await context.newPage();
    await begin(p);
    const cdp = await context.newCDPSession(p);
    const stick = (await p.locator("#stick").boundingBox())!,
      run = (await p.locator("#sprint").boundingBox())!;
    const joystick = {
      x: stick.x + stick.width / 2,
      y: stick.y + stick.height / 2,
      id: 1,
    };
    const sprint = {
      x: run.x + run.width / 2,
      y: run.y + run.height / 2,
      id: 2,
    };
    await p.evaluate(() => {
      const g = (window as any).__game;
      g.setState({ x: 6, z: 11 });
      g.walkTo(22, 11);
    });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [joystick],
    });
    await expect
      .poll(() => p.evaluate(() => (window as any).__game.path.length))
      .toBe(0);
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [joystick, sprint],
    });
    await expect
      .poll(() => p.evaluate(() => (window as any).__game.inputs.sprinting))
      .toBe(true);
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [
        { ...joystick, x: joystick.x + 20, y: joystick.y + 20 },
        sprint,
      ],
    });
    await expect
      .poll(() =>
        p.evaluate(() => (window as any).__game.inputs.motion.running),
      )
      .toBe(true);
    expect(await p.evaluate(() => (window as any).__game.path.length)).toBe(0);
    expect(
      await p.evaluate(() => (window as any).__game.state.stamina),
    ).toBeLessThan(100);
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchCancel",
      touchPoints: [],
    });
    await expect
      .poll(() => p.evaluate(() => (window as any).__game.inputs))
      .toMatchObject({ axis: { x: 0, y: 0 }, sprinting: false });
    await p.getByRole("button", { name: "Pause game" }).tap();
    const t = await p.evaluate(() => (window as any).__game.state.elapsed);
    await p.waitForTimeout(300);
    expect(await p.evaluate(() => (window as any).__game.state.elapsed)).toBe(
      t,
    );
    await p.getByRole("button", { name: "Resume shift" }).tap();
    await p.evaluate(() => {
      Object.defineProperty(document, "hidden", {
        configurable: true,
        value: true,
      });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    const hidden = await p.evaluate(() => (window as any).__game.state.elapsed);
    await p.waitForTimeout(300);
    expect(await p.evaluate(() => (window as any).__game.state.elapsed)).toBe(
      hidden,
    );
  } finally {
    await context.close();
  }
});

test("live discovery, regional escalation, escape and capture retry", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true,
  });
  try {
    const p = await context.newPage(),
      errors = errorsOn(p);
    await begin(p);
    await briefing(p);
    await p.evaluate(() => {
      const g = (window as any).__game;
      g.setState({ x: 13.75, z: 11, stage: 1, hp: 82 });
      Object.assign(g.guard, {
        x: 18,
        z: 11,
        heading: -Math.PI / 2,
        facing: -Math.PI / 2,
      });
    });
    await expect(p.locator("#alert")).toContainText("RUN", { timeout: 12000 });
    expect(
      await p.evaluate(
        () =>
          (window as any).__game.chase.enemies.filter((e: any) => e.active)
            .length,
      ),
    ).toBeGreaterThan(3);
    // Walk the actual tap route at normal speed. No sprint or simulated time skips.
    const target = await p.evaluate(() =>
      (window as any).__game.screen({ x: 5, z: 7.5 }),
    );
    await p.touchscreen.tap(target[0], target[1]);
    await expect(p.locator("#alert")).toContainText("CLEAR", {
      timeout: 18000,
    });
    const { hp, stamina } = await p.evaluate(
      () => (window as any).__game.state,
    );
    // A second visitor may cross the route. A single tag must not prevent a walking escape.
    expect(hp).toBeGreaterThanOrEqual(62);
    expect(stamina).toBe(100);
    await p.evaluate(() => {
      const g = (window as any).__game;
      g.resetChase();
      g.setState({ x: 15, z: 11, hp: 1, stage: 2, relay: true });
      Object.assign(g.guard, {
        x: 14.5,
        z: 11,
        heading: Math.PI / 2,
        mode: "pursuit",
      });
    });
    await expect(p.getByRole("heading", { name: "Tagged!" })).toBeVisible();
    expect(await p.evaluate(() => (window as any).__game.state.hp)).toBe(0);
    await p.getByRole("button", { name: "Retry from checkpoint" }).tap();
    expect(await p.evaluate(() => (window as any).__game.state)).toMatchObject({
      stage: 2,
      captures: 1,
      hp: 82,
    });
    await p.reload();
    await continueFromTitle(p);
    await expect(p.locator("#objective")).toContainText("Return to Mara");
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("an enabled-audio save wakes on the first trusted touch after resuming", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  try {
    const p = await context.newPage();
    const running = () => p.evaluate(() => (window as any).__game.audioRunning);
    await p.goto("/?test=1");
    await p.locator("#title-settings").tap();
    await p.locator("#opening-sound").tap();
    await p.locator("#title-settings-done").tap();
    await expect.poll(running).toBe(true);
    await startFresh(p);
    await briefing(p);
    await p.reload();
    expect(await running()).toBe(false);
    await p.evaluate(() =>
      window.dispatchEvent(
        new PointerEvent("pointerup", { pointerType: "touch" }),
      ),
    );
    expect(await running()).toBe(false);
    await continueFromTitle(p);
    await expect(p.locator("#objective")).toContainText("Restore");
    await expect.poll(running).toBe(true);
  } finally {
    await context.close();
  }
});

async function pixelLuminance(page: Page, points: [number, number][]) {
  const png = (await page.screenshot()).toString("base64");
  return page.evaluate(
    async ({ png, points }) => {
      const bitmap = await createImageBitmap(
        await (await fetch(`data:image/png;base64,${png}`)).blob(),
      );
      const canvas = document.createElement("canvas");
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const pixels = canvas.getContext("2d")!;
      pixels.drawImage(bitmap, 0, 0);
      return points.map(([x, y]) => {
        const data = pixels.getImageData(
          Math.round(x) - 1,
          Math.round(y) - 1,
          3,
          3,
        ).data;
        let luminance = 0;
        for (let i = 0; i < data.length; i += 4)
          luminance +=
            data[i] * 0.2126 + data[i + 1] * 0.7152 + data[i + 2] * 0.0722;
        return luminance / 9;
      });
    },
    { png, points },
  );
}

test("flashlight paints the near floor and wall but cannot light or detect behind it", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true,
  });
  try {
    const p = await context.newPage(),
      errors = errorsOn(p);
    await begin(p);
    await briefing(p);
    const { points, seen } = await p.evaluate(async () => {
      const g = (window as any).__game;
      const path = "/src/game/chase.ts";
      const { detects } = await import(path);
      const samples = [
        { x: 13.6, z: 9.55 },
        { x: 13, z: 9.12 },
        { x: 13, z: 6.8 },
      ];
      g.freeze();
      g.setState({ x: 19.5, z: 11, stage: 1 });
      g.resetChase();
      for (const e of g.chase.enemies) e.active = e === g.guard;
      Object.assign(g.guard, { x: 13, z: 11, heading: Math.PI });
      g.renderFrame();
      return {
        points: samples.map((point, i) =>
          g.screen(point, i === 1 ? 1.1 : 0.02),
        ),
        seen: samples.map((point) => detects(g.guard, point, [], false)),
      };
    });
    const lit = await pixelLuminance(p, points);
    await p.evaluate(() => {
      const g = (window as any).__game;
      g.guard.heading = 0;
      g.renderFrame();
    });
    const dark = await pixelLuminance(p, points);
    expect(seen).toEqual([true, true, false]);
    expect(lit[0] - dark[0], `near floor ${lit} vs ${dark}`).toBeGreaterThan(
      10,
    );
    expect(lit[1] - dark[1], `wall face ${lit} vs ${dark}`).toBeGreaterThan(8);
    expect(
      Math.abs(lit[2] - dark[2]),
      `behind wall ${lit} vs ${dark}`,
    ).toBeLessThan(2);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("battery exhaustion and explicit dock recharge in the lounge", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 430, height: 932 },
    hasTouch: true,
    isMobile: true,
  });
  try {
    const p = await context.newPage();
    await begin(p);
    await p.evaluate(() =>
      (window as any).__game.setState({ x: 3.6, z: 15.55, battery: 0.1 }),
    );
    await p.getByRole("button", { name: "Toggle night vision" }).tap();
    await expect
      .poll(() => p.evaluate(() => (window as any).__game.state.battery))
      .toBe(0);
    await expect(p.locator("body")).not.toHaveClass(/night/);
    await p.getByRole("button", { name: /RECHARGE/ }).tap();
    expect(await p.evaluate(() => (window as any).__game.state.battery)).toBe(
      100,
    );
  } finally {
    await context.close();
  }
});

test("animated opening pauses, skips, and preserves EN/JP story state", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  try {
    const p = await context.newPage(),
      errors = errorsOn(p);
    await p.goto("/?test=1");
    await p.locator("#play-muted").tap();
    const clip = p.locator("#opening-film");
    const time = () => clip.evaluate((video: HTMLVideoElement) => video.currentTime);
    await expect.poll(time).toBeGreaterThan(0.5);
    await p.getByRole("button", { name: "Pause", exact: true }).tap();
    const pausedAt = await time();
    await p.waitForTimeout(210);
    expect(await time()).toBe(pausedAt);
    await p.locator("#film-language").tap();
    await expect(p.locator("html")).toHaveAttribute("lang", "ja");
    await expect(p.locator("#film-caption")).toContainText("九州");
    await p.getByRole("button", { name: "再生", exact: true }).tap();
    await expect.poll(time).toBeGreaterThan(pausedAt + 0.15);
    await p.locator("#film-skip").tap();
    await p.locator("#new-game").tap();
    await p.getByRole("button", { name: "マラと話す" }).tap();
    await p.getByRole("button", { name: "全文を表示" }).tap();
    await expect(
      p.getByRole("heading", { name: "マラ・サントス" }),
    ).toBeVisible();
    await expect(p.locator(".dialogue-text")).toContainText("非常用発電機");
    await p
      .getByRole("button", { name: "イマンを探すよ。みんなを集めておいて。" })
      .tap();
    await p.getByRole("button", { name: "施設に戻る" }).tap();
    await expect(p.locator("#objective")).toContainText("中継タイル");
    await p.reload();
    await continueFromTitle(p);
    await expect(p.locator("html")).toHaveAttribute("lang", "ja");
    await expect(p.getByRole("button", { name: "日誌" })).toBeVisible();
    await p.locator("#language").tap();
    await expect(p.locator("html")).toHaveAttribute("lang", "en");
    await expect(p.locator("#objective")).toContainText("Data Hall");
    await p.getByRole("button", { name: "Journal" }).tap();
    await expect(
      p.getByText("Conversation history", { exact: true }),
    ).toBeVisible();
    await expect(
      p.getByText("You: I’ll find Iman. Keep everyone together.", {
        exact: true,
      }),
    ).toBeVisible();
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("crosses the campus gate and uses both staircases through the touch map", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 932, height: 430 },
    hasTouch: true,
    isMobile: true,
  });
  try {
    const p = await context.newPage(),
      errors = errorsOn(p);
    await begin(p);
    const openMap = () =>
      p.getByRole("button", { name: "Map", exact: false }).tap();
    await openMap();
    await p.getByRole("button", { name: "Campus Yard", exact: true }).tap();
    await p.locator('[data-room="gatehouse"]').tap();
    await runRoute(p);
    await expect(p.locator("#location")).toHaveText("GUARDHOUSE");
    await openMap();
    await p.getByRole("button", { name: "Third Floor", exact: true }).tap();
    await p.getByRole("button", { name: "Walk to the stairs" }).tap();
    await runRoute(p);
    await p.getByRole("button", { name: /STAIRS · 2F/ }).tap();
    await expect(p.locator("#location")).toContainText("2F");
    await mapWalk(p, "mechanical");
    await expect(p.locator("#location")).toContainText("MECHANICAL PLANT");
    await openMap();
    await p.getByRole("button", { name: "Third Floor", exact: true }).tap();
    await p.getByRole("button", { name: "Walk to the stairs" }).tap();
    await runRoute(p);
    await p.getByRole("button", { name: /STAIRS · 3F/ }).tap();
    await mapWalk(p, "terrace");
    await expect(p.locator("#location")).toContainText("3F · TERRACE");
    await p.reload();
    await continueFromTitle(p);
    await expect(p.locator("#location")).toContainText("3F · TERRACE");
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("audio gain restores after repeated mute and resumes saved preferences", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  try {
    const p = await context.newPage();
    const gain = () => p.evaluate(() => (window as any).__game.audioGain ?? 0);
    await begin(p);
    await p.getByRole("button", { name: "Pause game" }).tap();
    for (let i = 0; i < 2; i++) {
      await p.locator("#audio").tap();
      await expect.poll(gain).toBeGreaterThan(0.4);
      await p.locator("#audio").tap();
      await expect.poll(gain).toBeLessThan(0.005);
    }
    await p.locator("#audio").tap();
    for (const [selector, value] of [
      ["#volume", 45],
      ["#bgm", 23],
      ["#sfx", 67],
    ] as const)
      await p.locator(selector).evaluate((element, value) => {
        const slider = element as HTMLInputElement;
        slider.value = String(value);
        slider.dispatchEvent(new Event("input", { bubbles: true }));
      }, value);
    await p.reload();
    expect(await gain()).toBe(0);
    await continueFromTitle(p);
    await p.getByRole("button", { name: "Pause game" }).tap();
    await expect.poll(gain).toBeGreaterThan(0.42);
    await expect(p.locator("#bgm")).toHaveValue("23");
    await expect(p.locator("#sfx")).toHaveValue("67");
    await p.locator("#audio").tap();
    await expect.poll(gain).toBeLessThan(0.005);
  } finally {
    await context.close();
  }
});

test("opening audio unlocks on touch, pauses with the page, and replays without replacing a save", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true,
  });
  try {
    const p = await context.newPage();
    const errors = errorsOn(p);
    const assetRequests: string[] = [];
    p.on("request", (request) => {
      if (request.url().includes("/audio/")) assetRequests.push(request.url());
    });
    await p.goto("/?test=1");
    await expect(p.locator("#play-with-sound")).toBeVisible();
    expect(assetRequests).toEqual([]);
    await p.locator("#play-with-sound").tap();
    const clip = p.locator("#opening-film");
    const snapshot = () => p.evaluate(() => ({
      film: (window as any).__game.openingAudioPlaying,
      music: (window as any).__game.musicPlaying,
    }));
    await expect.poll(async () => (await snapshot()).film).toBe(true);
    await expect.poll(() => clip.evaluate((video: HTMLVideoElement) => video.currentTime)).toBeGreaterThan(1);
    await p.evaluate(() => window.dispatchEvent(new Event("blur")));
    await expect.poll(() => clip.evaluate((video: HTMLVideoElement) => video.paused)).toBe(true);
    await expect.poll(async () => (await snapshot()).film).toBe(false);
    await p.evaluate(() => window.dispatchEvent(new Event("focus")));
    await p.locator("#film-play").tap();
    await expect.poll(async () => (await snapshot()).film).toBe(true);
    await p.locator("#film-skip").tap();
    await expect.poll(async () => (await snapshot()).music).toBe("title");
    await p.locator("#new-game").tap();
    await briefing(p);
    await p.getByRole("button", { name: "Pause game" }).tap();
    await p.locator("#title-return").tap();
    await p.locator("#replay-opening").tap();
    await expect.poll(async () => (await snapshot()).film).toBe(true);
    await p.locator("#film-skip").tap();
    await continueFromTitle(p);
    await expect(p.locator("#objective")).toContainText("Restore");
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
