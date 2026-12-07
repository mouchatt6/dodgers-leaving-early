import { chromium } from '@playwright/test';
const BASE = 'http://localhost:4200';
const b = await chromium.launch();
for (const vp of [{width:1440,height:900},{width:390,height:844}]) {
  const ctx = await b.newContext({ viewport: vp });
  for (const h of ['figure-6','figure-4','inning-5','appendix-code','figure-10']) {
    const p = await ctx.newPage();
    await p.goto(`${BASE}/#${h}`, { waitUntil: 'networkidle' });
    const r = [];
    for (const t of [100, 600, 1500, 3000]) { await p.waitForTimeout(t - (r.length? [100,600,1500,3000][r.length-1]:0)); r.push(await p.evaluate((id)=>Math.round(document.getElementById(id).getBoundingClientRect().top), h)); }
    console.log(vp.width, h, r.join(' -> '));
    await p.close();
  }
  // KaTeX overflow
  const p = await ctx.newPage();
  await p.goto(BASE + '/', { waitUntil: 'networkidle' });
  const o = await p.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    return [...document.querySelectorAll('.katex')].filter(k => k.getBoundingClientRect().right > vw + 1).map(k => {
      let c = k.parentElement; let clip = 'none';
      while (c) { const s = getComputedStyle(c); if (s.overflowX !== 'visible') { clip = c.className + ':' + s.overflowX; break; } c = c.parentElement; }
      return k.textContent.slice(0, 60) + ' | right=' + Math.round(k.getBoundingClientRect().right) + ' | clip=' + clip + ' | in=' + (k.closest('section,details')?.id);
    });
  });
  console.log(vp.width, 'katex overflow:', JSON.stringify(o, null, 1));
  await ctx.close();
}
await b.close();
