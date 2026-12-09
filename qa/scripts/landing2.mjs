import { chromium } from '@playwright/test';
const b = await chromium.launch();
for (const [w, h] of [[1920, 1080], [1440, 900], [390, 844]]) {
  for (const [tag, ms, rm] of [['t03', 300, false], ['lit', 2800, false], ['rm', 300, true]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: rm ? 'reduce' : 'no-preference' });
    const p = await ctx.newPage();
    await p.goto('http://localhost:4230/', { waitUntil: 'load' });
    await p.waitForTimeout(ms);
    await p.screenshot({ path: `qa/screenshots/landing2-${w}-${tag}.png` });
    const ov = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (ov > 0) console.log('overflow', w, tag, ov);
    await ctx.close();
  }
}
await b.close();
