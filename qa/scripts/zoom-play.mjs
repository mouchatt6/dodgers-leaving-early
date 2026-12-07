import { chromium } from '@playwright/test';
const b = await chromium.launch();
for (const [w,h] of [[1920,1080],[1440,900]]) {
const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
const p = await ctx.newPage();
await p.goto('http://localhost:4200/#figure-4', { waitUntil: 'networkidle' });
await p.waitForTimeout(2000);
const c = p.locator('#figure-4');
await c.getByRole('button', { name: 'Blowout', exact: true }).click();
await c.getByRole('button', { name: 'Let the crowd adjust' }).click();
await p.waitForTimeout(2500);
const svg = c.locator('svg').first();
const box = await svg.boundingBox();
console.log(w, 'stadium svg box', JSON.stringify(box));
await c.getByRole('button', { name: 'Play the 8th and 9th' }).click();
await p.waitForTimeout(4000);
await p.screenshot({ path: `qa/screenshots/zoom-${w}-play-mid-roads.png`, clip: { x: box.x, y: box.y + box.height * 0.6, width: box.width, height: box.height * 0.4 } });
await p.waitForTimeout(5600);
await p.screenshot({ path: `qa/screenshots/zoom-${w}-play-end-roads.png`, clip: { x: box.x, y: box.y + box.height * 0.6, width: box.width, height: box.height * 0.4 } });
// measure car size
const cars = await p.evaluate(() => [...document.querySelectorAll('#figure-4 svg g[class*=car], #figure-4 svg [data-car]')].slice(0,3).map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }));
console.log(w, 'car px', JSON.stringify(cars));
await ctx.close();
}
await b.close();
