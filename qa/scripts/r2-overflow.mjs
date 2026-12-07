// Elements (not SVG internals) extending past the viewport or clipped inside their scroll container.
import { chromium } from '@playwright/test';
const b = await chromium.launch();
for (const [w, h] of [[390, 844], [1440, 900], [1920, 1080]]) {
  const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
  await p.goto('http://localhost:4210/', { waitUntil: 'networkidle' });
  await p.keyboard.press('a'); await p.waitForTimeout(300);
  const r = await p.evaluate(() => {
    const vw = document.documentElement.clientWidth; const out = [];
    for (const el of document.querySelectorAll('main *')) {
      if (el.closest('svg') || el.closest('.katex-mathml') || el.closest('.sr-only')) continue;
      const r = el.getBoundingClientRect();
      if (r.width && r.right > vw + 1) out.push(`${el.tagName}.${el.className} r=${Math.round(r.right)}`);
      if (el.scrollWidth > el.clientWidth + 2 && ['auto', 'scroll', 'hidden'].includes(getComputedStyle(el).overflowX) && el.clientWidth) out.push(`SCROLLS ${el.tagName}.${String(el.className).slice(0,40)} ${el.clientWidth}/${el.scrollWidth} in #${el.closest('[id]')?.id}`);
    }
    return out;
  });
  console.log(w, r.filter((x) => x.startsWith('SCROLLS') || !/^(T|CAPTION|THEAD|TBODY)/.test(x)).slice(0, 40));
}
await b.close();
