import { chromium } from '@playwright/test';
const b = await chromium.launch();
async function shot(w,h,presenter,fig,name,full){
  const ctx = await b.newContext({ viewport:{width:w,height:h}, reducedMotion:'reduce', deviceScaleFactor: w===390?2:1 });
  const p = await ctx.newPage();
  await p.goto('http://localhost:4173/', { waitUntil:'networkidle' });
  if (presenter) { await p.keyboard.press('p'); await p.waitForTimeout(300); }
  await p.evaluate((id)=>document.getElementById(id).scrollIntoView({behavior:'instant',block:'start'}),fig);
  await p.waitForTimeout(400);
  await p.screenshot({ path:'qa/screenshots/'+name, fullPage:false });
  await ctx.close();
}
await shot(1440,900,true,'figure-4','fix2-1440-presenter-figure-4.png');
await shot(390,844,false,'figure-9','fix2-390-figure-9.png');
await b.close();
