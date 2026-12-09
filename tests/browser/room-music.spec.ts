import { expect, test } from "@playwright/test";

test("the opening and the main rooms play distinct mastered cues", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  try {
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("response", (response) => {
      if (response.url().includes("/audio/") && !response.ok())
        errors.push(response.url());
    });
    await page.goto("/?test=1");
    await page.locator("#play-with-sound").click();
    await expect.poll(() => page.evaluate(() => (window as any).__game.openingAudioPlaying)).toBe(true);
    await page.locator("#film-skip").click();
    const playing = (cue: string) =>
      expect.poll(() => page.evaluate(() => (window as any).__game.musicPlaying)).toBe(cue);
    await playing("title");
    await page.locator("#title-settings").click();
    await page.locator("#opening-mode").selectOption("story");
    await page.locator("#title-settings-done").click();
    await page.locator("#new-game").click();
    await playing("room-reception");
    await page.locator("#interact").click();
    await page.getByText("I’ll find Iman. Keep everyone together.", { exact: true }).click();
    await page.getByText("Back to the facility", { exact: true }).click();
    // Isolate room arrangements from the intentionally higher-priority pursuit score.
    await page.evaluate(() => { (window as any).__game.chase.shield = 60; });
    for (const [room, cue] of [
      ["noc", "room-noc"],
      ["mmr", "room-mmr"],
      ["crew", "room-crew"],
      ["lounge", "room-lounge"],
    ]) {
      await page.locator("#map").click();
      await page.locator(`[data-room="${room}"]`).click();
      await playing(cue);
    }
    await expect(page.locator("#world")).toHaveAttribute("data-walking","false");
    for (const [x,z,cue] of [
      [36,16,"room-hall-b"], [36,42,"room-hall-c"], [59,26,"room-freight"],
    ] as const) {
      await page.evaluate(([x,z]) => {
        const game = (window as any).__game;
        Object.assign(game.state,{x,z});
        game.chase.shield = 60;
      }, [x,z]);
      await playing(cue);
    }
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
