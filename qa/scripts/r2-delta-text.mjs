import { chromium } from '@playwright/test';
const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await p.goto('http://localhost:4210/', { waitUntil: 'networkidle' });
const pol = p.locator('#figure-9');
await pol.getByText('Advanced: size of the change').click();
const slider = pol.getByLabel('Size of the policy change in utils');
for (const name of ['Post-game events', 'Close exits until the final out', 'Cap the early exit']) {
  await pol.getByRole('button', { name, exact: true }).click();
  for (const d of ['0.5', '1.8', '3']) { await slider.fill(d); await p.waitForTimeout(100);
    console.log(`${name} Δ=${d}\n  W/L: ${await pol.getByTestId('policy-winners').innerText()}\n  COND: ${await pol.getByTestId('policy-condition').innerText()}\n  slot: ${(await pol.locator('foreignObject div').first().innerText()).replace(/\s+/g,' ')}\n  ledger-ord: ${(await pol.getByTestId('policy-state-ordinary').innerText()).replace(/\s+/g,' ')}`); }
}
await b.close();
