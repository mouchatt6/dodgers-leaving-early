import { chromium } from '@playwright/test';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
await p.waitForTimeout(2600);
const t = await p.evaluate(async () => {
  document.querySelector('.landing__actions a').click();
  const t0 = performance.now(); const samples = [];
  while (performance.now() - t0 < 2200) { await new Promise(r => requestAnimationFrame(r)); samples.push([Math.round(performance.now() - t0), Math.round(scrollY)]); }
  const end = samples[samples.length - 1][1];
  const settled = samples.find(([, y]) => Math.abs(y - end) < 2);
  return { at400: samples.find(s => s[0] >= 400)[1], at800: samples.find(s => s[0] >= 800)[1], end, settledMs: settled[0] };
});
console.log(JSON.stringify(t));
await b.close();
