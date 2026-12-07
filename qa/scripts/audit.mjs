// QA audit: network, anchors, keyboard, screenshots. Run against `npx serve out -l 4200`.
// node qa/scripts/audit.mjs
import { chromium } from '@playwright/test';
import fs from 'node:fs';

const BASE = process.env.BASE_URL ?? 'http://localhost:4200';
const OUT = new URL('../screenshots/', import.meta.url).pathname;
fs.mkdirSync(OUT, { recursive: true });
const log = [];
const note = (...a) => { const s = a.join(' '); log.push(s); console.log(s); };

const VIEWPORTS = [
  { name: '1920', width: 1920, height: 1080 },
  { name: '1440', width: 1440, height: 900 },
  { name: '390', width: 390, height: 844 },
];

async function settle(page) {
  // Walk the page so scroll-triggered reveals fire, then return to top.
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 600) {
    await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: 'instant' }), y);
    await page.waitForTimeout(60);
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(300);
}

async function shotAt(page, selector, file, vp) {
  const ok = await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return false;
    const y = el.getBoundingClientRect().top + window.scrollY - 8;
    window.scrollTo({ top: y, behavior: 'instant' });
    return true;
  }, selector);
  if (!ok) { note(`MISSING selector ${selector}`); return; }
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}${vp}-${file}.png` });
}

const browser = await chromium.launch();
for (const reduced of [false, true]) {
  for (const vp of VIEWPORTS) {
    const tag = `${vp.name}${reduced ? '-rm' : ''}`;
    const ctx = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      reducedMotion: reduced ? 'reduce' : 'no-preference',
    });
    const page = await ctx.newPage();
    const external = [];
    const errors = [];
    page.on('request', (r) => { const u = r.url(); if (!u.startsWith(BASE) && !u.startsWith('data:') && !u.startsWith('blob:')) external.push(u); });
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`${m.type()}: ${m.text()}`); });
    page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
    page.on('response', (r) => { if (r.status() >= 400) errors.push(`HTTP ${r.status()} ${r.url()}`); });

    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    await page.screenshot({ path: `${OUT}${tag}-hero.png` });
    await settle(page);
    await page.screenshot({ path: `${OUT}${tag}-full.png`, fullPage: true });

    // Horizontal overflow
    const overflow = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const bad = [];
      for (const el of document.querySelectorAll('body *')) {
        const r = el.getBoundingClientRect();
        if (r.width && (r.right > vw + 1 || r.left < -1)) {
          const cs = getComputedStyle(el);
          if (cs.position === 'fixed' || el.closest('.table-wrap, pre, .sr-only, [aria-hidden=true]')) continue;
          bad.push(`${el.tagName.toLowerCase()}.${(el.className?.baseVal ?? el.className ?? '').toString().slice(0, 40)} right=${Math.round(r.right)}`);
        }
      }
      return { docW: document.documentElement.scrollWidth, vw, bad: bad.slice(0, 15) };
    });
    note(`[${tag}] docScrollWidth=${overflow.docW} vw=${overflow.vw} overflowing=${overflow.bad.length}`, overflow.bad.join(' | '));

    if (!reduced || vp.name === '1920') {
      for (let n = 1; n <= 9; n++) await shotAt(page, `#inning-${n}`, `inning-${n}${reduced ? '-rm' : ''}`, vp.name);
      await shotAt(page, '#figure-4', `figure-4${reduced ? '-rm' : ''}`, vp.name);
      await shotAt(page, '#figure-9', `figure-9${reduced ? '-rm' : ''}`, vp.name);
      await shotAt(page, '#figure-5', `figure-5${reduced ? '-rm' : ''}`, vp.name);
      await shotAt(page, '#figure-8', `figure-8${reduced ? '-rm' : ''}`, vp.name);
      await shotAt(page, '#tldr', `tldr${reduced ? '-rm' : ''}`, vp.name);
    }

    if (!reduced) {
      // Anchors
      const anchors = await page.evaluate(() => {
        const ids = new Set([...document.querySelectorAll('[id]')].map((e) => e.id));
        const hrefs = [...document.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute('href').slice(1));
        const missing = [...new Set(hrefs)].filter((h) => h && !ids.has(h));
        const figs = [...ids].filter((i) => /^figure-\d+$/.test(i)).sort();
        const innings = [...ids].filter((i) => /^inning-\d$/.test(i)).sort();
        const apps = [...ids].filter((i) => /^appendix-/.test(i)).sort();
        const dupIds = [...document.querySelectorAll('[id]')].map((e) => e.id).filter((v, i, a) => a.indexOf(v) !== i);
        return { missing, figs, innings, apps, dupIds, n: hrefs.length };
      });
      note(`[${tag}] anchors: ${anchors.n} hash links, missing=${JSON.stringify(anchors.missing)} dupIds=${JSON.stringify(anchors.dupIds)}`);
      note(`[${tag}] figures=${anchors.figs.join(',')} innings=${anchors.innings.join(',')} appendix=${anchors.apps.join(',')}`);

      // Keys 1–9
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await page.locator('body').click({ position: { x: 5, y: 5 } }).catch(() => {});
      const keyRes = [];
      for (let n = 1; n <= 9; n++) {
        await page.keyboard.press(String(n));
        await page.waitForTimeout(1200);
        const top = await page.evaluate((k) => Math.round(document.getElementById(`inning-${k}`).getBoundingClientRect().top), n);
        keyRes.push(`${n}:${top}`);
      }
      note(`[${tag}] key jumps (inning top px after key): ${keyRes.join(' ')}`);

      // A toggles appendix
      await page.keyboard.press('a');
      await page.waitForTimeout(300);
      const openCount = await page.evaluate(() => [...document.querySelectorAll('details.appendix-panel')].filter((d) => d.open).length);
      const total = await page.evaluate(() => document.querySelectorAll('details.appendix-panel').length);
      note(`[${tag}] after A: ${openCount}/${total} appendix panels open`);
      await settle(page);
      await shotAt(page, '#appendix', 'appendix-open', vp.name);
      await shotAt(page, '#figure-10', 'figure-10', vp.name);
      await shotAt(page, '#appendix-code', 'appendix-code', vp.name);
      await shotAt(page, '#appendix-cite', 'appendix-cite', vp.name);
      await shotAt(page, '#appendix-repeated-game', 'appendix-repeated', vp.name);
      await page.screenshot({ path: `${OUT}${tag}-full-appendix-open.png`, fullPage: true });
      await page.keyboard.press('a');
      await page.waitForTimeout(200);
      const openAfter = await page.evaluate(() => [...document.querySelectorAll('details.appendix-panel')].filter((d) => d.open).length);
      note(`[${tag}] after 2nd A: ${openAfter} open`);

      // Presenter mode
      await page.keyboard.press('p');
      await page.waitForTimeout(400);
      const pres = await page.evaluate(() => document.documentElement.dataset.presenter);
      note(`[${tag}] presenter=${pres}`);
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await page.waitForTimeout(300);
      await page.screenshot({ path: `${OUT}${tag}-presenter-hero.png` });
      await shotAt(page, '#inning-4', 'presenter-inning-4', vp.name);
      await shotAt(page, '#figure-4', 'presenter-figure-4', vp.name);
      await shotAt(page, '#figure-9', 'presenter-figure-9', vp.name);
      await page.keyboard.press('p');

      // Deep link to an appendix panel
      const p2 = await ctx.newPage();
      await p2.goto(BASE + '/#appendix-repeated-game', { waitUntil: 'networkidle' });
      await p2.waitForTimeout(800);
      const deep = await p2.evaluate(() => ({ open: document.getElementById('appendix-repeated-game').open, top: Math.round(document.getElementById('appendix-repeated-game').getBoundingClientRect().top) }));
      note(`[${tag}] deep link #appendix-repeated-game -> open=${deep.open} top=${deep.top}`);
      await p2.screenshot({ path: `${OUT}${tag}-deeplink-repeated.png` });
      await p2.goto(BASE + '/#figure-6', { waitUntil: 'networkidle' });
      await p2.waitForTimeout(800);
      note(`[${tag}] deep link #figure-6 top=${await p2.evaluate(() => Math.round(document.getElementById('figure-6').getBoundingClientRect().top))}`);
      await p2.close();
    }

    note(`[${tag}] external requests: ${external.length ? external.join(', ') : 'none'}`);
    note(`[${tag}] console errors/warnings: ${errors.length ? errors.join(' || ') : 'none'}`);
    await ctx.close();
  }
}
await browser.close();
fs.writeFileSync(new URL('../audit-log.txt', import.meta.url), log.join('\n') + '\n');
