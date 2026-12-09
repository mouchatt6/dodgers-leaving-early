import { chromium } from '@playwright/test';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
await p.waitForTimeout(500);
const r = await p.evaluate(async () => {
  const t = document.getElementById('article-start');
  const info = { margin: getComputedStyle(t).scrollMarginTop, pad: getComputedStyle(document.documentElement).scrollPaddingTop, cls: document.documentElement.className };
  document.querySelector('.landing__actions a').click();
  const samples = [];
  const t0 = performance.now();
  while (performance.now() - t0 < 2500) { await new Promise(r => requestAnimationFrame(r)); samples.push(Math.round(scrollY)); }
  return { info, first: samples.slice(0, 3), last: samples.slice(-3), top: Math.round(t.getBoundingClientRect().top), offsetTop: t.offsetTop, maxScroll: document.documentElement.scrollHeight - innerHeight };
});
console.log(JSON.stringify(r));
await b.close();
