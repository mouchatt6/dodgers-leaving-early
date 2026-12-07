import { chromium } from '@playwright/test';
const b = await chromium.launch();
for (const [w,h] of [[1920,1080],[1440,900],[390,844]]) for (const pres of [false,true]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } });
  const p = await ctx.newPage();
  await p.goto('http://localhost:4200/', { waitUntil: 'networkidle' });
  if (pres) { await p.keyboard.press('p'); await p.waitForTimeout(300); }
  const r = await p.evaluate(() => [...document.querySelectorAll('.table-wrap')].map(t => { const f = t.closest('figure,[id^=figure-]'); const cs = getComputedStyle(t); return `${f?.id}:${t.scrollWidth}/${t.clientWidth} ovx=${cs.overflowX}`; }).filter(s => { const [a,b2] = s.split(':')[1].split(' ')[0].split('/').map(Number); return a > b2 + 1; }));
  console.log(w, pres ? 'presenter' : '', 'clipped tables:', r.join(' | ') || 'none');
  if (w === 1920 && !pres) { await p.evaluate(() => { const e = document.getElementById('figure-2'); window.scrollTo({ top: e.getBoundingClientRect().top + scrollY - 80, behavior: 'instant' }); }); await p.waitForTimeout(800); await p.screenshot({ path: 'qa/screenshots/1920-figure-2.png' }); }
  await ctx.close();
}
await b.close();
