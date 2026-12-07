import { chromium } from '@playwright/test';
const S = 'qa/screenshots/';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
const p = await ctx.newPage();
await p.goto('http://localhost:4200/', { waitUntil: 'networkidle' });
const crowd = p.locator('#figure-4');
const txt = async () => (await crowd.locator('[data-testid=crowdsim-live]').textContent()).trim();
const board = async () => (await crowd.locator('ul').last().innerText()).replace(/\s+/g, ' ');
const status = async () => crowd.getByRole('status').innerText();
// Hero CTA
await p.getByRole('link', { name: 'Play it out', exact: true }).click();
await p.waitForTimeout(2000);
console.log('Play-it-out -> figure-4 top', await p.evaluate(() => Math.round(document.getElementById('figure-4').getBoundingClientRect().top)));
await p.screenshot({ path: S + 'ix-1440-cta-landing.png' });
for (const st of ['Close game', 'Ordinary game', 'Blowout']) {
  await crowd.getByRole('button', { name: st, exact: true }).click();
  for (let i = 0; i < 3; i++) await crowd.getByRole('button', { name: new RegExp(`Section ${i+1} .*: Stay`) }).click();
  await crowd.getByRole('button', { name: 'Let the crowd adjust' }).click();
  await p.waitForTimeout(3500);
  console.log(st, '| status', await status(), '| leavers', await crowd.getByTestId('crowdsim-leavers').innerText(), '| total', await crowd.getByTestId('crowdsim-total').innerText(), '|', await board());
  // all leave -> adjust
  for (let i = 0; i < 3; i++) await crowd.getByRole('button', { name: new RegExp(`Section ${i+1} .*: Leave`) }).click();
  console.log('  all leave:', await status(), '|', await board());
  await crowd.getByRole('button', { name: 'Let the crowd adjust' }).click();
  await p.waitForTimeout(3500);
  console.log('  adjust from LLL ->', await status(), 'leavers', await crowd.getByTestId('crowdsim-leavers').innerText());
}
// Animation frames in blowout with 2 leavers
await crowd.getByRole('button', { name: 'Play the 8th and 9th' }).click();
for (const t of [1200, 3500, 6500, 9800]) { await p.waitForTimeout(t === 1200 ? 1200 : t - [1200,3500,6500][[3500,6500,9800].indexOf(t)]); await crowd.screenshot({ path: S + `ix-1440-play-${t}.png` }); }
// Advanced: tie T-V = t(2) in blowout: V=2
await crowd.getByText('Advanced: edit the parameters').click();
const field = (l) => crowd.getByLabel(l, { exact: true });
await crowd.locator('input[type=number]').first().fill('2');
await p.waitForTimeout(300);
console.log('TIE V=2 blowout:', await status(), '|', await board(), '|', (await crowd.locator('p').filter({ hasText: 'Regime' }).innerText()));
console.log('  warnings:', await crowd.locator('ul').filter({ hasText: 'Tie' }).allInnerTexts(), await crowd.getByText('A tie means').count());
await crowd.screenshot({ path: S + 'ix-1440-tie.png' });
await crowd.getByRole('button', { name: 'Let the crowd adjust' }).click(); await p.waitForTimeout(3000);
console.log('  tie adjust ->', await status(), await crowd.getByTestId('crowdsim-leavers').innerText());
// Uneven t: t = 1, 3, 8, V=1 (T-V=5 between 3 and 8 -> 2 leavers)
await crowd.locator('input[type=number]').first().fill('1');
const nums = crowd.locator('input[type=number]');
await nums.nth(3).fill('3'); await nums.nth(4).fill('8');
await p.waitForTimeout(300);
console.log('UNEVEN t=(1,3,8) blowout:', await status(), '|', await board(), '|', await crowd.locator('p').filter({ hasText: 'Regime' }).innerText());
await crowd.screenshot({ path: S + 'ix-1440-uneven.png' });
// Invalid t (decreasing)
await nums.nth(3).fill('9');
await p.waitForTimeout(300);
console.log('INVALID t=(1,9,8):', await crowd.locator('p').filter({ hasText: 'Regime' }).innerText(), '|', (await crowd.locator('ul').allInnerTexts()).join(' / ').slice(0, 300));
// Empty field
await nums.nth(3).fill('');
await p.waitForTimeout(200);
console.log('EMPTY t2:', await crowd.locator('p').filter({ hasText: 'Regime' }).innerText(), '| explainer', await crowd.getByText('A stayer gets').innerText());
await crowd.getByRole('button', { name: 'Reset to paper values' }).click().catch(e => console.log('reset disabled?', e.message.slice(0, 80)));
console.log('after reset explainer', await crowd.getByText('A stayer gets').innerText());

// POLICY
const pol = p.locator('#figure-9');
const ledger = async () => (await Promise.all(['close','ordinary','blowout'].map(s => pol.getByTestId('policy-state-'+s).innerText()))).map(x => x.replace(/\s+/g,' ')).join(' || ');
const totals = async () => `${await pol.getByTestId('policy-total-base').innerText()} vs ${await pol.getByTestId('policy-total-policy').innerText()} | ${await pol.getByTestId('policy-verdict').innerText()}`;
for (const name of ['Base model','Post-game events','Faster post-game exit','Close exits until the final out','Cap the early exit','Rotating early-exit signal']) {
  await pol.getByRole('button', { name, exact: true }).click();
  await p.waitForTimeout(200);
  console.log('\nPOLICY', name, '\n ', await ledger(), '\n ', await totals(), '\n  W/L:', await pol.getByTestId('policy-winners').innerText(), '\n  COND:', await pol.getByTestId('policy-condition').innerText());
  await pol.screenshot({ path: S + `ix-1440-policy-${name.replace(/\W+/g,'-')}.png` });
}
// delta edges for cap
await pol.getByRole('button', { name: 'Cap the early exit', exact: true }).click();
await pol.getByText('Advanced: size of the change').click();
const slider = pol.getByLabel('Size of the policy change in utils');
for (const d of ['1', '0.5', '0.9', '1.1', '3', '2']) {
  await slider.fill(d); await p.waitForTimeout(150);
  console.log(`CAP delta=${d}:`, (await pol.getByTestId('policy-state-blowout').innerText()).replace(/\s+/g,' '), '|', await totals());
}
await pol.getByRole('button', { name: 'Post-game events', exact: true }).click();
for (const d of ['2', '3']) { await slider.fill(d); await p.waitForTimeout(150); console.log(`RAISE-V delta=${d}:`, await ledger(), '|', await totals()); }
await pol.getByRole('button', { name: 'Close exits until the final out', exact: true }).click();
await slider.fill('2'); await p.waitForTimeout(150); console.log('SLOW delta=2:', await ledger(), '|', await totals(), '| COND', await pol.getByTestId('policy-condition').innerText());
await slider.fill('1.5');
// probabilities: blowout 0.65 -> slow-all beats?
const pr = (s) => pol.getByLabel('Probability of ' + s);
await pr('blowout').fill('0.8'); await p.waitForTimeout(150);
console.log('SLOW probs blowout=.8:', await pol.getByText('The three always sum').innerText(), '|', await totals());
await pr('ordinary').fill('0.2'); await p.waitForTimeout(150);
console.log('then ordinary=.2:', (await pol.locator('[class*=probVal]').allInnerTexts()).join(','), '|', await totals());
// exactly blowout = 3x ordinary: close 0.2, ord 0.2, blow 0.6
await pr('close').fill('0.2'); await p.waitForTimeout(150);
console.log('then close=.2:', (await pol.locator('[class*=probVal]').allInnerTexts()).join(','), '|', await totals());
await pr('blowout').fill('1'); await p.waitForTimeout(150);
await pr('close').fill('0.5'); await p.waitForTimeout(150);
console.log('blow=1 then close=.5:', (await pol.locator('[class*=probVal]').allInnerTexts()).join(','), '|', await totals());
await pol.screenshot({ path: S + 'ix-1440-policy-probs-edit.png' });
await b.close();
