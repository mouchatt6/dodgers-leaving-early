import { chromium } from '@playwright/test';
const b = await chromium.launch();
for (const [w, h] of [[1920, 1080], [390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto('http://localhost:4173/#article-start', { waitUntil: 'networkidle' });
  await p.waitForTimeout(500);
  const board = p.getByText('BOTTOM 7');
  console.log(w, 'BOTTOM 7 count', await board.count());
  await p.evaluate((dy) => window.scrollBy(0, dy), w > 1000 ? 380 : 420);
  await p.waitForTimeout(300);
  await p.screenshot({ path: `qa/screenshots/bottom7-${w}.png` });
  await p.close();
}
await b.close();
