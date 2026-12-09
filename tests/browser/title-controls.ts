import type { Page } from "@playwright/test";

export async function startFresh(page: Page, mode: "story" | "default" = "story") {
  await page.locator("#skip-opening").tap();
  if (mode === "story") {
    await page.locator("#title-settings").tap();
    await page.locator("#opening-mode").selectOption("story");
    await page.locator("#title-settings-done").tap();
  }
  await page.locator("#new-game").tap();
}

export async function continueFromTitle(page: Page) {
  await page.locator("#continue-game").tap();
}
