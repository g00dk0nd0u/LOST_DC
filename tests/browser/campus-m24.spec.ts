import { test, expect } from '@playwright/test';

for (const viewport of [{width:390,height:844},{width:844,height:390}]) {
  test(`campus passage and save resume on ${viewport.width}x${viewport.height}`, async ({browser}) => {
    const context=await browser.newContext({viewport,hasTouch:true,isMobile:true});
    const page=await context.newPage();
    const errors:string[]=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{
      if(localStorage.getItem('last-shift.save.v4')) return;
      localStorage.setItem('last-shift.save.v3',JSON.stringify({version:3,difficulty:'story',x:27.5,z:11,stage:1,elapsed:2,checkpointTime:0,fuel:71,relay:false,captures:0,hp:95,stamina:100,battery:80,night:false,trust:2,recovered:false,nvUsed:false,choice:'',found:[],inventory:[],history:[],campaign:{day:1,beat:0,ending:null,finished:false,flags:[],food:100,fatigue:0}}));
    });
    await page.goto('/');
    await page.locator('#continue-game').tap();
    await expect(page.locator('#interact')).toContainText('CAMPUS');
    await page.locator('#interact').tap();
    await expect(page.locator('#location')).toContainText('WELCOME');
    await page.locator('#map').tap();
    await expect(page.getByRole('button', {name:'Commons Building · 1F',exact:true})).toBeVisible();
    await expect(page.locator('[data-expanded-room]')).toHaveCount(8);
    await page.reload();
    await page.locator('#continue-game').tap();
    await expect(page.locator('#location')).toContainText('WELCOME');
    expect(errors).toEqual([]);
    await context.close();
  });
}
