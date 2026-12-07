import { chromium } from '@playwright/test';
const b = await chromium.launch();
for (const [w, h] of [[1920, 1080], [390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
  for (let y = 0; y < 50000; y += 600) { await p.evaluate(y => window.scrollTo(0, y), y); await p.waitForTimeout(20); }
  for (const id of ['figure-4', 'figure-9']) {
    await p.evaluate(id => document.getElementById(id).scrollIntoView({ behavior: 'instant' }), id);
    await p.waitForTimeout(400);
    await p.locator(`#${id} svg`).first().screenshot({ path: `qa/screenshots/lots-${w}-${id}.png` });
  }
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(400);
  await p.screenshot({ path: `qa/screenshots/lots-${w}-hero.png` });
  await p.close();
}
await b.close();
