import { chromium } from '@playwright/test';
const b = await chromium.launch();
for (const [w, h, presenter] of [[1920, 1080, false], [1440, 900, false], [1440, 900, true], [390, 844, false]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto('http://localhost:4173/simulation/', { waitUntil: 'networkidle' });
  if (presenter) await p.keyboard.press('p');
  await p.waitForTimeout(500);
  const ow = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  await p.screenshot({ path: `qa/screenshots/sim-${w}${presenter ? '-presenter' : ''}.png`, fullPage: !presenter });
  console.log(w, presenter ? 'presenter' : '', 'overflow', ow);
  await p.close();
}
await b.close();
