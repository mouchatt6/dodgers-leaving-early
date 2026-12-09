import { chromium } from '@playwright/test';
const b = await chromium.launch();
for (const w of [1440, 390]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  await p.goto('http://localhost:4173/simulation/', { waitUntil: 'networkidle' });
  const svg = p.getByTestId('crowd-sim').locator('svg').first();
  await svg.screenshot({ path: `qa/screenshots/sim-bottom7-${w}.png` });
  await p.close();
}
await b.close();
