import { expect, test } from '@playwright/test';
import { continueFromTitle } from './title-controls';

for (const viewport of [{width:844,height:390},{width:390,height:844}]) {
  test(`store story, companion and save ${viewport.width}x${viewport.height}`, async ({browser}) => {
    test.setTimeout(90_000);
    const context=await browser.newContext({viewport,hasTouch:true,isMobile:true});
    const page=await context.newPage();
    const errors:string[]=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{
      if (localStorage.getItem('last-shift.save.v4')) return;
      localStorage.setItem('last-shift.save.v3',JSON.stringify({
        version:3,difficulty:'story',x:499.1,z:8.9,stage:4,elapsed:2300,checkpointTime:0,
        fuel:42,relay:true,captures:0,hp:95,stamina:100,battery:80,night:false,trust:2,
        recovered:true,nvUsed:false,choice:'neighbors',found:[],inventory:[],history:[],
        campaign:{day:3,beat:0,ending:null,finished:false,flags:[],food:100,fatigue:0},
      }));
    });
    await page.goto('http://127.0.0.1:4178/');
    await continueFromTitle(page);
    await expect(page.locator('#interact')).toContainText('ENTER');
    await page.locator('#interact').tap();
    await expect(page.locator('#location')).toHaveText('MORI MART');
    await expect(page.locator('#party-members')).toHaveText('Eli');
    await page.locator('#map').tap();
    await page.getByRole('button',{name:'Kei · store clerk'}).tap();
    await expect(page.locator('#world')).toHaveAttribute('data-walking','true');
    await expect(page.locator('#world')).toHaveAttribute('data-walking','false',{timeout:25_000});
    await expect(page.locator('#interact')).toContainText('TALK');
    await page.locator('#interact').tap();
    await page.getByRole('button',{name:'Copy only names and destinations.'}).tap();
    await expect(page.getByText('Kei covers the notes with a receipt.',{exact:false})).toBeVisible();
    await page.getByRole('button',{name:'Keep exploring'}).tap();
    await page.reload();
    await continueFromTitle(page);
    await expect(page.locator('#location')).toHaveText('MORI MART');
    await expect(page.locator('#party-members')).toHaveText('Eli');
    await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('last-shift.save.v4')!).campaign.flags)).toContain('passengers-private');
    await page.locator('#map').tap();
    await page.getByRole('button',{name:'Exit',exact:true}).tap();
    await expect(page.locator('#world')).toHaveAttribute('data-walking','true');
    await expect(page.locator('#world')).toHaveAttribute('data-walking','false',{timeout:25_000});
    await expect(page.locator('#interact')).toContainText('LEAVE');
    await page.locator('#interact').tap();
    await expect(page.locator('#location')).toHaveText('LANTERN ARCADE');
    expect(errors).toEqual([]);
    await context.close();
  });
}

test('a nearby pursuer follows into a workshop with an escape opportunity', async ({browser}) => {
  const context=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  const page=await context.newPage();
  await page.addInitScript(()=>localStorage.setItem('last-shift.save.v3',JSON.stringify({
    version:3,difficulty:'story',x:595.1,z:13.6,stage:4,elapsed:3500,checkpointTime:0,
    fuel:10,relay:true,captures:0,hp:95,stamina:100,battery:80,night:false,trust:2,
    recovered:true,nvUsed:false,choice:'neighbors',found:[],inventory:[],history:[],
    campaign:{day:4,beat:0,ending:null,finished:false,flags:[],food:100,fatigue:0},
  })));
  await page.goto('/?test=1');
  await continueFromTitle(page);
  await page.evaluate(()=>{
    const g=(window as any).__game;
    const e=g.chase.enemies.find((enemy:any)=>enemy.spec.id==='thief');
    g.chase.shield=0;
    Object.assign(e,{x:g.state.x+2.5,z:g.state.z,heading:-Math.PI/2,facing:-Math.PI/2,
      active:true,mode:'wander',attention:0,reaction:0});
    for(let i=0;i<65 && e.mode!=='pursuit';i++) g.step(1/30);
  });
  await expect.poll(()=>page.evaluate(()=>(window as any).__game.chase.pursuing)).toBe(true);
  await expect(page.locator('#interact')).toContainText('ENTER');
  await page.locator('#interact').tap();
  await expect(page.locator('#location')).toHaveText('GLASSWING WORKSHOP');
  expect(await page.evaluate(()=>(window as any).__game.chase.enemies.some((e:any)=>e.active && e.mode==='search'))).toBe(true);
  await expect(page.locator('#interact')).toContainText('LEAVE');
  await context.close();
});

test('a closed shop opens after waiting and advances the fuel clock', async ({browser}) => {
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  const page=await context.newPage();
  await page.addInitScript(()=>localStorage.setItem('last-shift.save.v3',JSON.stringify({
    version:3,difficulty:'story',x:499.1,z:8.9,stage:4,elapsed:1800,checkpointTime:0,
    fuel:42,relay:true,captures:0,hp:95,stamina:100,battery:80,night:false,trust:2,
    recovered:true,nvUsed:false,choice:'neighbors',found:[],inventory:[],history:[],
    campaign:{day:3,beat:0,ending:null,finished:false,flags:[],food:100,fatigue:0},
  })));
  await page.goto('http://127.0.0.1:4178/');
  await continueFromTitle(page);
  await expect(page.locator('#interact')).toContainText('CLOSED');
  const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('last-shift.save.v4') ?? localStorage.getItem('last-shift.save.v3')!).elapsed);
  await page.locator('#interact').tap();
  await page.getByRole('button',{name:'Wait until opening'}).tap();
  await expect(page.locator('#interact')).toContainText('ENTER');
  const after=await page.evaluate(()=>JSON.parse(localStorage.getItem('last-shift.save.v4')!).elapsed);
  expect(after-before).toBeGreaterThan(300);
  await context.close();
});
