// Figure 10 blowout tab + 390 hero pause button position.
import { chromium } from '@playwright/test';
const b = await chromium.launch();
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await p.goto('http://localhost:4210/', { waitUntil: 'networkidle' });
await p.keyboard.press('a'); await p.waitForTimeout(300);
const f = p.locator('#figure-10');
await f.getByRole('button', { name: /Blowout/ }).or(f.getByRole('tab', { name: /Blowout/ })).first().click();
await p.waitForTimeout(300);
await f.screenshot({ path: 'qa/screenshots/r2-1440-figure-10-blowout.png' });
console.log(await f.getByRole('button', { name: /Blowout/ }).or(f.getByRole('tab', { name: /Blowout/ })).first().getAttribute('aria-pressed'), await f.getByRole('button', { name: /Blowout/ }).or(f.getByRole('tab', { name: /Blowout/ })).first().getAttribute('aria-selected'));
// keyboard focus order sample in Figure 4
await p.evaluate(() => document.getElementById('figure-4').scrollIntoView({ behavior: 'instant' }));
await p.locator('#figure-4 button').first().focus();
const order = [];
for (let i = 0; i < 14; i++) { order.push(await p.evaluate(() => (document.activeElement.getAttribute('aria-label') || document.activeElement.textContent).trim().slice(0, 30))); await p.keyboard.press('Tab'); }
console.log('focus order fig4:', order.join(' | '));
await b.close();
