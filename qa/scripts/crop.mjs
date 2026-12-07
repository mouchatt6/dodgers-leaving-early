// node qa/scripts/crop.mjs <url-hash-or-empty> <w> <h> <x> <y> <cw> <ch> <out> [reduced]
import { chromium } from '@playwright/test';
const [hash, w, h, x, y, cw, ch, out, rm] = process.argv.slice(2);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 2, reducedMotion: rm ? 'reduce' : 'no-preference' });
const p = await ctx.newPage();
await p.goto('http://localhost:4200/' + (hash || ''), { waitUntil: 'networkidle' });
await p.waitForTimeout(2500);
await p.screenshot({ path: `qa/screenshots/${out}.png`, clip: { x: +x, y: +y, width: +cw, height: +ch } });
await b.close();
