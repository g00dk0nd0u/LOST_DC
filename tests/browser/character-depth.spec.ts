import { expect, test } from "@playwright/test";

test("character depth preserves the face in front of racks and walls, but not behind a rack", async ({ browser }, info) => {
  const viewport = { width: 390, height: 844 };
  const scene = async (name: string, z: number, x = 39.5, room = "DATA HALL A") => {
    const page = await browser.newPage({ viewport, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    try {
      await page.addInitScript(({ x, z }) => {
        localStorage.setItem("last-shift.save.v3", JSON.stringify({
          version: 3, difficulty: "story", x, z, stage: 1, elapsed: 2,
          checkpointTime: 0, fuel: 71, relay: false, captures: 0, hp: 95,
          stamina: 100, battery: 80, night: false, trust: 2, recovered: false,
          nvUsed: false, choice: "", found: [], inventory: [], history: [],
          campaign: { day: 1, beat: 0, ending: null, finished: false, flags: [], food: 100, fatigue: 0 },
        }));
      }, { x, z });
      await page.goto("http://127.0.0.1:4178/");
      await page.locator("#continue-game").tap();
      await expect(page.locator("#location")).toContainText(room);
      await page.locator("#scene").waitFor();
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const shot = await page.screenshot({ path: info.outputPath(name + ".png") });
      return await page.evaluate(async data => {
        const img = new Image();
        img.src = "data:image/png;base64," + data;
        await img.decode();
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0);
        // Right-hand part of the player's face at the camera's centre.
        // The cool blue scenery occupying the same pixels never meets this palette.
        const rgba = ctx.getImageData(img.width / 2 + 10, img.height / 2 - 110, 45, 63).data;
        let facePixels = 0;
        for (let i = 0; i < rgba.length; i += 4) {
          const [r, g, b] = [rgba[i], rgba[i + 1], rgba[i + 2]];
          if (r >= 135 && r - g >= 31 && g > b + 12) facePixels++;
        }
        return facePixels;
      }, shot.toString("base64"));
    } finally { await page.close(); }
  };
  const clear = await scene("clear-of-rack", -6.25);
  const front = await scene("in-front-of-rack", -7.145);
  const rear = await scene("behind-rack", -9.255);
  expect(clear).toBeGreaterThan(500);
  expect(front).toBeGreaterThan(clear * 0.82);
  expect(rear).toBeLessThan(clear * 0.1);
  expect(await scene("in-front-of-wall", 13.52, 31, "DATA HALL B")).toBeGreaterThan(500);
});
