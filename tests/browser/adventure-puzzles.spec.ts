import { expect, test } from '@playwright/test';
import { continueFromTitle } from './title-controls';

const puzzles = [
  {
    name: 'station', x: 1162, z: 7, day: 3, flag: 'adventure-passengers-start',
    labels: ['Cup', 'Sun', 'Rain'], taps: [1, 2, 0], choice: 'Hang the sorted cards.',
    result: 'adventure-passengers-board', language: 'en',
  },
  {
    name: 'workshop', x: 1287, z: 7.4, day: 4, flag: 'adventure-machine-start',
    labels: ['四角', '丸', '波'], taps: [2, 0, 1], choice: '二つの記録を比べる。',
    result: 'adventure-machine-check', language: 'ja',
  },
] as const;

for (const fixture of puzzles) {
  test(`${fixture.name} puzzle uses its localized symbols and validates the answer`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true,
    });
    try {
      const page = await context.newPage();
      const errors: string[] = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.addInitScript(({ x, z, day, flag, language }) => {
        localStorage.setItem('lost-dc.language', language);
        localStorage.setItem('last-shift.save.v3', JSON.stringify({
          version: 3, difficulty: 'story', x, z, stage: 4,
          elapsed: 2300, checkpointTime: 0, fuel: 33, relay: true, captures: 0,
          hp: 95, stamina: 100, battery: 80, night: false, trust: 2,
          recovered: true, nvUsed: false, choice: 'neighbors', found: [], inventory: [], history: [],
          campaign: { day, beat: 0, ending: null, finished: false, flags: [flag], food: 100, fatigue: 0 },
        }));
      }, fixture);
      await page.goto('http://127.0.0.1:4178/');
      await continueFromTitle(page);
      await page.locator('#interact').tap();
      const cards = page.locator('[data-card]');
      await expect(cards).toHaveCount(3);
      await expect(cards.nth(0)).toHaveText(fixture.labels[0]);
      await page.getByRole('button', { name: fixture.choice }).tap();
      await expect(page.locator('#adventure-feedback')).not.toBeEmpty();
      for (let index = 0; index < fixture.taps.length; index++) {
        for (let tap = 0; tap < fixture.taps[index]; tap++) await cards.nth(index).tap();
        await expect(cards.nth(index)).toHaveText(fixture.labels[fixture.taps[index]]);
      }
      await page.getByRole('button', { name: fixture.choice }).tap();
      await expect(page.locator('#adventure-return')).toBeVisible();
      const flags = await page.evaluate(() =>
        JSON.parse(localStorage.getItem('last-shift.save.v4')!).campaign.flags as string[],
      );
      expect(flags).toContain(fixture.result);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

test('the station attendant stays while the passenger travels to the inn', async ({ browser }) => {
  const stops = [
    { x: 1159, z: 7.4, elapsed: 2460, title: 'Koji · station attendant' },
    { x: 1168, z: 7.4, elapsed: 2460, title: 'Riku · passenger' },
    { x: 1168, z: 7.4, elapsed: 2880, title: null },
    { x: 1200, z: 7.4, elapsed: 2880, title: 'Riku · passenger' },
  ];
  for (const stop of stops) {
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true,
    });
    try {
      const page = await context.newPage();
      await page.addInitScript(({ x, z, elapsed }) => {
        localStorage.setItem('last-shift.save.v3', JSON.stringify({
          version: 3, difficulty: 'story', x, z, stage: 4,
          elapsed, checkpointTime: 0, fuel: 24, relay: true, captures: 0,
          hp: 95, stamina: 100, battery: 80, night: false, trust: 2,
          recovered: true, nvUsed: false, choice: 'neighbors', found: [], inventory: [], history: [],
          campaign: { day: 4, beat: 0, ending: null, finished: false, flags: [], food: 100, fatigue: 0 },
        }));
      }, stop);
      await page.goto('http://127.0.0.1:4178/');
      await continueFromTitle(page);
      if (stop.title) {
        await expect(page.locator('#interact')).toContainText('TALK');
        await page.locator('#interact').tap();
        await expect(page.getByRole('heading', { name: stop.title })).toBeVisible();
      } else {
        await expect(page.locator('#interact')).toContainText('LOOK');
      }
    } finally {
      await context.close();
    }
  }
});
