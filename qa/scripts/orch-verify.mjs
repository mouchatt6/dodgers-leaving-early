import { chromium } from '@playwright/test';
const out = process.argv[2];
const b = await chromium.launch();
// fresh-load deep link
for (const w of [1440, 390]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  await p.goto('http://localhost:4173/#figure-6', { waitUntil: 'networkidle' });
  await p.waitForTimeout(1500);
  console.log(w, 'figure-6 top', await p.evaluate(() => Math.round(document.getElementById('figure-6').getBoundingClientRect().top)));
  await p.close();
}
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await p.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
await p.waitForTimeout(800);
await p.screenshot({ path: `${out}/v-hero.png` });
for (let y = 0; y < 50000; y += 600) { await p.evaluate(y => window.scrollTo(0, y), y); await p.waitForTimeout(25); }
await p.evaluate(() => document.getElementById('figure-4').scrollIntoView({ behavior: 'instant' }));
await p.getByRole('button', { name: /blowout/i }).first().click();
await p.getByRole('button', { name: /let the crowd adjust/i }).click();
await p.waitForTimeout(3000);
await p.getByRole('button', { name: /play the 8th/i }).click();
await p.waitForTimeout(9000);
await p.screenshot({ path: `${out}/v-fig4-end.png` });
await p.evaluate(() => document.getElementById('figure-2').scrollIntoView({ behavior: 'instant' })); await p.waitForTimeout(300);
await p.screenshot({ path: `${out}/v-fig2.png` });
await b.close();
