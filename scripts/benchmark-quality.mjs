import { chromium } from "@playwright/test";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const url = process.argv[2] || "http://localhost:3112";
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
  const p = await browser.newPage({ viewport, hasTouch: true, isMobile: true });
  await p.goto(url + "/?test=1");
  await p.getByRole("button", { name: "Begin the last shift" }).tap();
  await p.evaluate((player) => {
    window.__game.setState({ ...player, stage: 4 });
    window.__game.chase.shield = 120;
  }, player);
  await p.waitForTimeout(1300);
  console.log(
    name,
    await p.evaluate(async () => {
      const values = [];
      await new Promise((done) => {
        const frame = (t) => {
          values.push(t);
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
        ...window.__game.metrics,
      };
    }),
  );
  await p.close();
}
await browser.close();
