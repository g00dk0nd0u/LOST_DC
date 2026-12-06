import type { Page } from "@playwright/test";

export async function startFresh(page: Page) {
  await page.locator("#skip-opening").tap();
  await page.locator("#new-game").tap();
}

export async function continueFromTitle(page: Page) {
  await page.locator("#continue-game").tap();
}
