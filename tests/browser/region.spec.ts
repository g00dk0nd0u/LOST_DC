import { test, expect } from '@playwright/test';

for (const viewport of [{width:844,height:390},{width:390,height:844}]) {
  test(`regional trip and save ${viewport.width}x${viewport.height}`, async ({browser}) => {
    test.setTimeout(100_000);
    const context = await browser.newContext({viewport, hasTouch:true, isMobile:true});
    const page = await context.newPage();
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => {
      if (localStorage.getItem('last-shift.save.v4')) return;
      localStorage.setItem('last-shift.save.v3', JSON.stringify({
        version:3, difficulty:'story', x:-37,z:11,stage:4, elapsed:700, checkpointTime:0,
        fuel:60, relay:true,captures:0,hp:100,stamina:100,battery:80,night:false,
        trust:2,recovered:true,nvUsed:false,choice:'neighbors',found:[],inventory:[],history:[],
        campaign:{day:2,beat:0,ending:null,finished:false,flags:[],food:100,fatigue:0},
      }));
    });
    await page.goto('http://127.0.0.1:4178/');
    await page.locator('#continue-game').tap();
    await expect(page.locator('#interact')).toContainText('Mountain Road');
    await page.locator('#interact').tap();
    await expect(page.locator('#location')).toHaveText('CEDAR PASS');
    await expect(page.locator('#party-members')).toHaveText('Eli · Ren · Mara');
    await page.locator('#map').tap();
    await page.getByRole('button',{name:'Seki · shuttle driver'}).tap();
    await expect(page.locator('#world')).toHaveAttribute('data-walking','true',{timeout:4_000});
    await expect(page.locator('#world')).toHaveAttribute('data-walking','false',{timeout:25_000});
    await expect(page.locator('#interact')).toContainText('TALK');
    await page.locator('#interact').tap();
    await page.getByRole('button',{name:'I’ll take a look'}).tap();
    await page.locator('#map').tap();
    await page.getByRole('button',{name:'Red blanket'}).tap();
    await expect(page.locator('#world')).toHaveAttribute('data-walking','true',{timeout:4_000});
    await expect(page.locator('#world')).toHaveAttribute('data-walking','false',{timeout:25_000});
    await expect(page.locator('#interact')).toContainText('INSPECT');
    await page.locator('#interact').tap();
    await page.getByRole('button',{name:'Remember this'}).tap();
    await page.reload();
    await page.locator('#continue-game').tap();
    await expect(page.locator('#location')).toHaveText('CEDAR PASS');
    await expect(page.locator('#party-members')).toHaveText('Eli · Ren · Mara');
    await page.locator('#map').tap();
    await page.getByRole('button',{name:'Seki · shuttle driver'}).tap();
    await expect(page.locator('#world')).toHaveAttribute('data-walking','true',{timeout:4_000});
    await expect(page.locator('#world')).toHaveAttribute('data-walking','false',{timeout:25_000});
    await page.locator('#interact').tap();
    await expect(page.getByText(/splits the blanket/)).toBeVisible();
    await page.getByRole('button',{name:'Keep going'}).tap();
    expect(errors).toEqual([]);
    await context.close();
  });
}
