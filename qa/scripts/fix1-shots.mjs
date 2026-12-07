import { chromium } from '@playwright/test';
const base = process.env.BASE_URL ?? 'http://localhost:4173';
const b = await chromium.launch();
for (const [name, w, h, presenter] of [['1920', 1920, 1080, false], ['1920-presenter', 1920, 1080, true], ['390', 390, 844, false]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } });
  const p = await ctx.newPage();
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  if (presenter) await p.keyboard.press('p');
  await p.waitForTimeout(500);
  const c = p.locator('#figure-4');
  await c.scrollIntoViewIfNeeded();
  await c.getByRole('button', { name: 'Blowout', exact: true }).click();
  await c.getByRole('button', { name: 'Let the crowd adjust' }).click();
  await p.waitForTimeout(3000);
  await c.getByRole('button', { name: 'Play the 8th and 9th' }).click();
  await p.waitForTimeout(8300);
  await c.screenshot({ path: `qa/screenshots/fix1-${name}-figure-4.png` });
  const q = p.locator('#figure-9');
  await q.scrollIntoViewIfNeeded();
  await q.getByRole('button', { name: 'Close exits until the final out' }).click();
  await q.screenshot({ path: `qa/screenshots/fix1-${name}-figure-9.png` });
  await q.getByRole('button', { name: 'Cap the early exit' }).click();
  await q.getByText('Advanced: size of the change').click();
  await q.getByLabel('Size of the policy change in utils').fill('1');
  await q.screenshot({ path: `qa/screenshots/fix1-${name}-figure-9-cap1.png` });
  await ctx.close();
}
await b.close();
