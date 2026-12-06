// Render opening interiors with the actual game geometry, lights and sprites.
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium } from "@playwright/test";

const target = resolve(process.argv[2] || "/tmp/lost-dc-score/frames");
const origin = process.argv[3] || "http://localhost:3122";
const preview = process.argv.includes("--preview");
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
await mkdir(target, { recursive: true });
try {
  const page = await browser.newPage({ viewport: { width: 480, height: 270 } });
  await page.route("**/cinematic-stage", (route) => route.fulfill({
    contentType: "text/html",
    body: '<!doctype html><title>LOST_DC capture stage</title><style>body{margin:0} canvas{display:block;width:480px;height:270px}</style><canvas id="stage"></canvas>',
  }));
  await page.goto(origin + "/cinematic-stage");
  await page.evaluate(async () => {
    const [{ View }, { fresh }, { createChase }] = await Promise.all([
      import("/src/render/scene.ts"),
      import("/src/game/state.ts"),
      import("/src/game/chase.ts"),
    ]);
    const canvas = document.querySelector("#stage");
    const view = new View(canvas);
    const chase = createChase();
    chase.enemies.forEach((enemy) => { enemy.active = false; });
    const pose = (x, z, heading=0, speed=0) => ({x,z,heading,speed,running:false});
    const interpolate = (a,b,t) => a+(b-a)*t;
    window.renderOpeningShot = (t) => {
      const state = fresh();
      let actor, focus, staff = {}, zoom = 1.35;
      if (t < 28.45) {
        const u = (t-25.5)/2.95;
        actor = pose(5.2,interpolate(7.8,5.9,u),Math.PI,1.35);
        staff.mara = pose(interpolate(6.6,5.95,u),5.3,-Math.PI/2,1.10);
        focus = {x:interpolate(5.4,5.0,u),z:interpolate(5.0,5.9,u)};
      } else if (t < 34) {
        const u = (t-28.45)/5.55;
        actor = pose(interpolate(4.85,6.4,u), 16.2, Math.PI/2, .94);
        staff.eli = pose(interpolate(6.45,5.3,u),17.85,-Math.PI/2,.82);
        focus = {x:interpolate(5.8,4.7,u),z:interpolate(17.45,17.7,u)};
      } else if (t < 41.45) {
        const u = (t-34)/7.45;
        actor = pose(interpolate(30.8,34,u),10.9,Math.PI/2,1.45);
        staff.iman = pose(interpolate(36,37.1,u),10.6,Math.PI/2,.93);
        focus = {x:interpolate(35.6,34.8,u),z:interpolate(8.9,9.85,u)};
        zoom = 1.12+u*.11;
      } else if (t < 52) {
        const u = (t-48.7)/3.3;
        actor = pose(34,10.9,Math.PI/2);
        staff.iman = pose(37.1,10.6,-Math.PI/2);
        focus = {x:interpolate(34.8,35.4,u),z:9.85};
        state.elapsed = 72*60;
        zoom = 1.22;
      } else {
        const u = (t-52)/10.8;
        const walk = Math.min(1,u*1.9);
        actor = pose(interpolate(5.1,3.5,walk),16.2,-Math.PI/2,walk<1?1.06:0);
        staff.eli = pose(6,17.85,-Math.PI/2);
        focus = {x:interpolate(5.2,4.2,u),z:interpolate(17.0,16.5,u)};
      }
      state.x = actor.x;
      state.z = actor.z;
      if (t < 41.45) {
        state.campaign.ending = "restart";
        state.campaign.finished = true;
      }
      view.zoom = zoom;
      view.resize();
      view.draw(state,chase,actor,1/24,{focus,staff});
      return canvas.toDataURL("image/png").slice(22);
    };
  });
  const marks = preview
    ? [26.8,30,38,50,57].map((second) => Math.round(second*24))
    : Array.from({ length: 74*24 }, (_, i) => i).filter((i) => {
        const t = i/24;
        return (t >= 25.5 && t < 41.45) || (t >= 48.7 && t < 62.8);
      });
  for (const index of marks) {
    const data = await page.evaluate((time) => window.renderOpeningShot(time), index/24);
    await writeFile(resolve(target,index.toString().padStart(4,"0")+".png"), Buffer.from(data,"base64"));
  }
  console.log("Captured", marks.length, "game-rendered frames in", target);
} finally {
  await browser.close();
}
