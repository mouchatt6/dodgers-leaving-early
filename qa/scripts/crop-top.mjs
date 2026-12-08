import { chromium } from '@playwright/test';
const b = await chromium.launch();
for (const w of [390, 1920]) {
  const p = await b.newPage({ viewport: { width: w, height: 300 } });
  await p.goto('http://localhost:4173/simulation/', { waitUntil: 'networkidle' });
  await p.screenshot({ path: `qa/screenshots/sim-top-${w}.png`, clip: { x: 0, y: 0, width: w, height: 60 } });
  await p.close();
}
await b.close();
