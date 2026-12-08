import { chromium } from '@playwright/test';
const b = await chromium.launch();
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto('http://localhost:4173/#article-start', { waitUntil: 'networkidle' });
  await p.waitForTimeout(600);
  await p.screenshot({ path: `qa/screenshots/hero-nobyline-${w}.png` });
  await p.close();
}
await b.close();
