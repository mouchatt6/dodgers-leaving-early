import { chromium } from '@playwright/test';
const b = await chromium.launch();
for (const [w, h] of [[1920, 1080], [1440, 900], [390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(400);
  await p.screenshot({ path: `qa/screenshots/landing-${w}.png` });
  console.log(w, 'overflow', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth));
  if (w === 1440) {
    await p.getByRole('link', { name: 'Read the article' }).click();
    await p.waitForTimeout(1500);
    console.log('after click: hero top', await p.evaluate(() => Math.round(document.getElementById('article-start').getBoundingClientRect().top)), location => 0);
    await p.screenshot({ path: `qa/screenshots/landing-after-read.png` });
  }
  await p.close();
}
await b.close();
