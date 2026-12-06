import { chromium } from "@playwright/test";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const url = process.argv[2] || "http://localhost:3112";
const scenarios = new Set(process.argv.slice(3));
const pursuit = scenarios.has("pursuit");
const sustained = scenarios.has("sustained");
for (const [name, viewport, player] of [
  ["Data Hall landscape", { width: 844, height: 390 }, { x: 32, z: 10.65 }],
  ["Data Hall portrait", { width: 390, height: 844 }, { x: 32, z: 10.65 }],
  ["Rainy roadside landscape", { width: 844, height: 390 }, { x: -33, z: 11 }],
  [
    "Remembered lab landscape",
    { width: 844, height: 390 },
    { x: 194.5, z: 5.5 },
  ],
]) {
  if (
    (pursuit || sustained || scenarios.has("hall")) &&
    !name.startsWith("Data Hall")
  )
    continue;
  const p = await browser.newPage({ viewport, hasTouch: true, isMobile: true });
  await p.goto(url + "/?test=1");
  if (scenarios.has("sound")) {
    await p.locator("#title-settings").tap();
    await p.locator("#opening-sound").tap();
    await p.locator("#title-settings-done").tap();
  }
  await p.locator("#skip-opening").tap();
  await p.locator("#new-game").tap();
  await p.evaluate((player) => {
    window.__game.setState({ ...player, stage: 4 });
    window.__game.chase.shield = 120;
  }, player);
  await p.waitForTimeout(1300);
  if (name.startsWith("Data Hall") && sustained) {
    for (const [x, z] of [
      [38, 11],
      [32, 10.5],
      [38, 11],
      [32, 10.5],
      [38, 11],
      [32, 10.5],
    ]) {
      await p.evaluate(([x, z]) => window.__game.walkTo(x, z), [x, z]);
      await p.waitForTimeout(5000);
    }
  }
  if (name.startsWith("Data Hall") && pursuit) {
    await p.evaluate(() => {
      const g = window.__game;
      const thief = g.chase.enemies.find((e) => e.spec.id === "thief");
      g.chase.shield = 0;
      Object.assign(thief, {
        x: 35.5,
        z: 10.65,
        heading: -Math.PI / 2,
        facing: -Math.PI / 2,
        mode: "pursuit",
        attention: 1,
        reaction: 0,
      });
      g.walkTo(26, 11);
    });
  }
  console.log(
    name,
    await p.evaluate(async () => {
      const values = [];
      let pursuitFrames = 0;
      let firstRender;
      let lastRender;
      await new Promise((done) => {
        const frame = (t) => {
          const rendererFrame = window.__game.metrics.renderedFrames;
          if (values.length === 0) firstRender = rendererFrame;
          lastRender = rendererFrame;
          values.push(t);
          if (window.__game.chase.pursuing) pursuitFrames++;
          if (values.length < 61) requestAnimationFrame(frame);
          else done();
        };
        requestAnimationFrame(frame);
      });
      const gaps = values
        .slice(1)
        .map((v, i) => v - values[i])
        .sort((a, b) => a - b);
      return {
        fps: +(60000 / (values.at(-1) - values[0])).toFixed(1),
        p95: +gaps[56].toFixed(1),
        pursuitFrames,
        drawsDuringSample: firstRender === undefined ? undefined : lastRender - firstRender,
        failed: Boolean(window.__game.failure),
        ...window.__game.metrics,
      };
    }),
  );
  await p.close();
}
await browser.close();
