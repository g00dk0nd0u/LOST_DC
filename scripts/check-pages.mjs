import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { chromium, expect } from "@playwright/test";

const root = resolve("dist");
const prefix = "/LOST_DC/";
const mime = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
  ".m4a": "audio/mp4",
};
await stat(resolve(root, "index.html")); // Build first; do not silently test the dev server.
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(
    new URL(req.url, "http://localhost").pathname,
  );
  const file = resolve(root, path.slice(prefix.length) || "index.html");
  if (!path.startsWith(prefix) || !file.startsWith(root + sep)) {
    res.writeHead(404).end();
    return;
  }
  try {
    const content = await readFile(file);
    res
      .writeHead(200, {
        "Content-Type": mime[extname(file)] || "application/octet-stream",
      })
      .end(content);
  } catch {
    if (!res.headersSent) res.writeHead(404);
    res.end();
  }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const origin = `http://127.0.0.1:${server.address().port}`;
let browser;
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  for (const [width, height] of [
    [390, 844],
    [844, 390],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: true,
      isMobile: true,
    });
    const errors = [];
    let skippingFilm = false;
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`);
    });
    page.on("requestfailed", (r) => {
      if (skippingFilm &&
          r.url().endsWith("/cinema/opening.mp4") &&
          r.failure()?.errorText === "net::ERR_ABORTED") return;
      errors.push(r.url());
    });
    await page.goto(origin + prefix);
    await expect(page).toHaveTitle("LOST_DC · Seven Days in Kyushu");
    if (width > height) {
      const media = [
        page.waitForResponse((r) => r.ok() && r.url().endsWith("/cinema/opening.mp4")),
        page.waitForResponse((r) => r.ok() && r.url().endsWith("/audio/opening-music.m4a")),
        page.waitForResponse((r) => r.ok() && r.url().endsWith("/audio/opening-effects.m4a")),
      ];
      await page.locator("#play-with-sound").tap();
      await Promise.all(media);
      await page.waitForFunction(() => document.querySelector("video")?.currentTime > 0.5);
      skippingFilm = true;
      await page.locator("#film-skip").tap();
    } else await page.locator("#skip-opening").tap();
    await page.locator("#new-game").tap();
    await page.getByRole("button", { name: /TALK · MARA/ }).tap();
    await expect(
      page.getByRole("heading", { name: "Mara Santos" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Show full text" }).tap();
    assert.equal(await page.evaluate(() => "__game" in window), false);
    const urls = await page.evaluate(() =>
      performance.getEntriesByType("resource").map((r) => r.name),
    );
    assert.ok(urls.length >= 2, "Production JavaScript and CSS must load");
    assert.ok(
      urls.every((url) => url.startsWith(origin + prefix)),
      `Asset escaped the Pages path: ${urls.join(", ")}`,
    );
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
    );
    assert.deepEqual(errors, []);
    console.log(
      `PASS production ${prefix} ${width}x${height}: story, dialogue, assets, no console errors`,
    );
    await page.close();
  }
} finally {
  await browser?.close();
  await new Promise((done) => server.close(done));
}
