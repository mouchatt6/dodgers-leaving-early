// Throwaway: screenshot the first caveat callout and the 1440 blowout ledger after choosing a policy.
import { chromium } from '@playwright/test';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://localhost:4190/', { waitUntil: 'networkidle' });
const total = await p.evaluate(() => document.body.scrollHeight);
for (let y = 0; y < total; y += 450) { await p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y); await p.waitForTimeout(40); }
await p.locator('aside[data-tone]').first().scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
await p.locator('aside[data-tone]').first().screenshot({ path: 'qa/design/after/1440-callout.png' });
await p.getByRole('button', { name: 'Rotating early-exit signal' }).click();
await p.waitForTimeout(500);
await p.getByTestId('policy-whatif').screenshot({ path: 'qa/design/after/1440-policy-signal.png' });
await b.close();
