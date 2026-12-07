// Throwaway: design-check screenshots. Usage: node qa/design/shoot.mjs <before|after>
import { chromium } from '@playwright/test';
const dir = `qa/design/${process.argv[2] ?? 'before'}`;
const url = 'http://localhost:4190/';
const sizes = [[1920, 1080], [1440, 900], [390, 844]];
const browser = await chromium.launch();
for (const [w, h] of sizes) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto(url, { waitUntil: 'networkidle' });
  const total = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < total; y += h / 2) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y);
    await page.waitForTimeout(60);
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${dir}/${w}-hero.png` });
  for (const id of ['tldr', 'inning-2', 'figure-4', 'figure-9', 'appendix']) {
    await page.evaluate((id) => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }), id);
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${dir}/${w}-${id}.png` });
  }
  if (w === 1440) await page.screenshot({ path: `${dir}/${w}-full.png`, fullPage: true });
  await page.close();
}
await browser.close();
