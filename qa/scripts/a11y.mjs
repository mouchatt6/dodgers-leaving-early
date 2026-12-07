import { chromium } from '@playwright/test';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
const p = await ctx.newPage();
await p.goto('http://localhost:4200/', { waitUntil: 'networkidle' });
const seq = [];
for (let i = 0; i < 30; i++) {
  await p.keyboard.press('Tab');
  seq.push(await p.evaluate(() => { const e = document.activeElement; const cs = getComputedStyle(e); return `${e.tagName.toLowerCase()}:${(e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 28)}[outline=${cs.outlineStyle}/${cs.outlineWidth}${cs.boxShadow !== 'none' ? ' +shadow' : ''}]`; }));
}
console.log('TAB ORDER:\n ' + seq.join('\n '));
await p.keyboard.press('Tab');
await p.screenshot({ path: 'qa/screenshots/a11y-focus-1440.png' });
const r = await p.evaluate(() => {
  const unnamed = [...document.querySelectorAll('button, a[href], input, select, summary')].filter(e => {
    const n = (e.getAttribute('aria-label') || e.textContent || '').trim() || (e.id && document.querySelector(`label[for="${e.id}"]`)) || e.closest('label') || e.getAttribute('aria-labelledby') || e.title;
    return !n;
  }).map(e => e.outerHTML.slice(0, 100));
  const imgs = [...document.querySelectorAll('svg')].filter(s => !s.closest('[aria-hidden=true]') && s.getAttribute('aria-hidden') !== 'true' && !s.getAttribute('role') && !s.querySelector('title')).length;
  const live = [...document.querySelectorAll('[aria-live],[role=status]')].map(e => `${e.getAttribute('aria-live') || e.getAttribute('role')}:${e.dataset.testid || e.className.toString().slice(0, 30)}`);
  // contrast
  const lum = (c) => { const m = c.match(/[\d.]+/g).map(Number); const [r, g, bb] = m.slice(0, 3).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * bb; };
  const bgOf = (e) => { while (e) { const c = getComputedStyle(e).backgroundColor; const m = c.match(/[\d.]+/g); if (m && (m.length < 4 || +m[3] > 0.5)) return c; e = e.parentElement; } return 'rgb(11,20,48)'; };
  const low = new Map();
  for (const e of document.querySelectorAll('body *')) {
    if (!e.childNodes.length || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
    if (e.closest('.sr-only, .katex-mathml, [aria-hidden=true], svg')) continue;
    const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity < 0.1) continue;
    const fg = cs.color; const m = fg.match(/[\d.]+/g); if (m.length > 3 && +m[3] < 1) { /* alpha */ }
    const L1 = lum(fg), L2 = lum(bgOf(e)); const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const size = parseFloat(cs.fontSize); const need = size >= 24 || (size >= 18.66 && +cs.fontWeight >= 700) ? 3 : 4.5;
    const alphaNote = m.length > 3 ? ` alpha=${m[3]}` : '';
    if (ratio < need || alphaNote) { const k = `${fg}${alphaNote} on ${bgOf(e)} ${size}px ratio=${ratio.toFixed(2)}`; if (!low.has(k)) low.set(k, e.textContent.trim().slice(0, 40)); }
  }
  return { unnamed, imgs, live, low: [...low].slice(0, 25), lang: document.documentElement.lang, title: document.title, h1: document.querySelectorAll('h1').length };
});
console.log(JSON.stringify(r, null, 1));
await b.close();
