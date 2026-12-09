import { webkit } from '@playwright/test';
const URL = 'http://localhost:4173/';
const b = await webkit.launch();
const out = {};
for (const [name, opts] of [['desktop', { viewport: { width: 1440, height: 900 } }], ['iphone', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }]]) {
  const ctx = await b.newContext(opts);
  const p = await ctx.newPage();
  await p.goto(URL, { waitUntil: 'domcontentloaded' });
  if (name === 'desktop') { await p.mouse.move(700, 450); await p.mouse.wheel(0, 1500); }
  else { await p.keyboard.press('PageDown'); await p.evaluate(() => window.dispatchEvent(new TouchEvent('touchmove', { cancelable: true }))); }
  await p.waitForTimeout(800);
  const early = await p.evaluate(() => Math.round(scrollY));
  await p.waitForTimeout(1500);
  if (name === 'desktop') { await p.mouse.wheel(0, 1500); } else { await p.keyboard.press('Space'); }
  await p.waitForTimeout(600);
  const later = await p.evaluate(() => Math.round(scrollY));
  await p.getByRole('link', { name: 'Read the article' }).click();
  await p.waitForTimeout(2200);
  const afterRead = await p.evaluate(() => Math.round(document.getElementById('article-start').getBoundingClientRect().top));
  out[name] = { early, later, afterReadTop: afterRead };
  await ctx.close();
}
console.log(JSON.stringify(out));
await b.close();
