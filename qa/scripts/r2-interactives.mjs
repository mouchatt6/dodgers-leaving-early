// QA round 2: functional probes of Figures 2, 4, 9 + hero + offline check. Serve out/ on :4210 first.
import { chromium } from '@playwright/test';
const URL = 'http://localhost:4210/';
const S = 'qa/screenshots/';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
const p = await ctx.newPage();
const external = [];
const errors = [];
p.on('request', (r) => { if (!r.url().startsWith(URL) && !r.url().startsWith('data:')) external.push(r.url()); });
p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); });
p.on('pageerror', (e) => errors.push(e.message));
await p.goto(URL, { waitUntil: 'networkidle' });

// Hero: a11y exposure of the cycling scoreboard, pause button
const heroStatus = await p.locator('section[aria-label^="Bottom of the 7th"]').getByRole('status').count();
console.log('HERO role=status exposed to AT:', heroStatus);
const snap = await p.locator('section[aria-label^="Bottom of the 7th"]').ariaSnapshot();
console.log('HERO aria snapshot:\n' + snap);
const pause = p.getByRole('button', { name: /scoreboard animation/ });
console.log('pause button count', await pause.count(), await pause.getAttribute('aria-label'));
const chip = async () => (await p.locator('section[aria-label^="Bottom of the 7th"] p').last().innerText()).replace(/\s+/g, ' ');
await pause.click();
const c1 = await chip(); await p.waitForTimeout(5000); const c2 = await chip();
console.log('paused: chip stays', c1, '->', c2, '| label now', await pause.getAttribute('aria-label'));
await pause.click();

// Figure 2 overflow
const fig2 = await p.evaluate(() => {
  const f = document.getElementById('figure-2');
  return [...f.querySelectorAll('table')].map((t) => {
    const w = t.parentElement; return { tw: t.scrollWidth, cw: w.clientWidth, sw: w.scrollWidth, right: Math.round(t.getBoundingClientRect().right), fr: Math.round(f.getBoundingClientRect().right) };
  });
});
console.log('FIG2 tables', JSON.stringify(fig2));

const crowd = p.locator('#figure-4');
const status = () => crowd.getByTestId('crowd-sim').getByRole('status').innerText();
const board = async () => (await crowd.locator('ul').first().innerText()).replace(/\s+/g, ' ');
const warn = async () => (await crowd.getByTestId('crowdsim-warnings').count()) ? (await crowd.getByTestId('crowdsim-warnings').innerText()).replace(/\s+/g, ' ') : '-';
const regime = async () => (await crowd.locator('p').filter({ hasText: 'Regime:' }).innerText());
const advWarn = async () => (await crowd.locator('details ul').count()) ? (await crowd.locator('details ul').innerText()).replace(/\s+/g, ' ') : '-';
const setProfile = async (prof) => { for (let i = 0; i < 3; i++) await crowd.getByRole('button', { name: new RegExp(`^Section ${i + 1} .*: ${prof[i] === 'L' ? 'Leave' : 'Stay'}$`) }).click(); };
const adjustRun = async () => { await crowd.getByRole('button', { name: 'Let the crowd adjust' }).click(); await p.waitForFunction(() => !document.querySelector('#figure-4 button.btn:not(.btn-primary)[disabled]'), null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(3500); };
await crowd.scrollIntoViewIfNeeded();
for (const st of ['Close game', 'Ordinary game', 'Blowout']) {
  await crowd.getByRole('button', { name: st, exact: true }).click();
  for (const prof of ['SSS', 'LLL', 'LSS', 'LLS']) {
    await setProfile(prof);
    const before = `${await status()} | ${await board()}`;
    await adjustRun();
    console.log(`${st} ${prof}: ${before}\n   -> ${await status()} leavers=${await crowd.getByTestId('crowdsim-leavers').innerText()} total=${await crowd.getByTestId('crowdsim-total').innerText()} live="${(await crowd.getByTestId('crowdsim-live').innerText()).slice(0, 160)}"`);
  }
}
// Play to end
await crowd.getByRole('button', { name: 'Blowout', exact: true }).click();
await setProfile('LLS');
await crowd.getByRole('button', { name: 'Play the 8th and 9th' }).click();
for (const t of [1500, 4500, 7000, 9800]) { await p.waitForTimeout(t === 1500 ? 1500 : t - [0, 1500, 4500, 7000][[1500, 4500, 7000, 9800].indexOf(t)]); await crowd.screenshot({ path: S + `r2-1440-crowd-play-${t}.png` }); }
console.log('after play phase:', await crowd.getByTestId('crowdsim-phase').innerText());
await setProfile('LLL'); await crowd.getByRole('button', { name: 'Play the 8th and 9th' }).click(); await p.waitForTimeout(9800);
console.log('LLL play end phase:', await crowd.getByTestId('crowdsim-phase').innerText());
await crowd.screenshot({ path: S + 'r2-1440-crowd-LLL-end.png' });
await setProfile('SSS'); await crowd.getByRole('button', { name: 'Play the 8th and 9th' }).click(); await p.waitForTimeout(9800);
await crowd.screenshot({ path: S + 'r2-1440-crowd-SSS-end.png' });

// Advanced edits
await crowd.getByText('Advanced: edit the parameters').click();
const nums = crowd.locator('details input[type=number]');
// Blowout tie: V=2 -> T-V = 4 = t(2)
await nums.nth(0).fill('2'); await p.waitForTimeout(200);
await setProfile('LSS');
console.log('\nTIE T-V=t(2) [LSS]:', await status(), '|', await board(), '|', await regime(), '| adv:', await advWarn(), '| panel:', await warn());
await crowd.screenshot({ path: S + 'r2-1440-crowd-tie.png' });
await setProfile('LLS');
console.log('TIE [LLS]:', await status(), '|', await board(), '| panel:', await warn());
await setProfile('SSS'); await adjustRun();
console.log('TIE adjust from SSS ->', await status(), 'leavers', await crowd.getByTestId('crowdsim-leavers').innerText(), '| live:', await crowd.getByTestId('crowdsim-live').innerText());
// Tie at t(1): V=5 -> T-V=1
await nums.nth(0).fill('5'); await p.waitForTimeout(200); await setProfile('SSS');
console.log('TIE T-V=t(1) [SSS]:', await status(), '|', await board(), '|', await regime(), '| adv:', await advWarn());
// Uneven t (1,2,9), V=1 -> T-V=5 in (2,9): 2 leavers; mixed should not use linear formula
await nums.nth(0).fill('1'); await nums.nth(2).fill('1'); await nums.nth(3).fill('2'); await nums.nth(4).fill('9'); await p.waitForTimeout(200);
await setProfile('SSS'); await adjustRun();
console.log('UNEVEN t=(1,2,9) blowout:', await status(), 'leavers', await crowd.getByTestId('crowdsim-leavers').innerText(), '|', await board(), '|', await regime(), '| expl:', await crowd.getByText('A stayer gets').innerText());
// Decimal t
await nums.nth(3).fill('4.9'); await p.waitForTimeout(200);
console.log('t(2)=4.9:', await board(), '|', await crowd.getByText('A stayer gets').innerText());
// Invalid order t=(1,9,8)
await nums.nth(3).fill('9'); await nums.nth(4).fill('8'); await p.waitForTimeout(200);
console.log('INVALID t=(1,9,8):', await status(), '|', await regime(), '| adv:', await advWarn(), '| panel:', await warn());
await crowd.screenshot({ path: S + 'r2-1440-crowd-invalid.png' });
// t(1) >= T
await nums.nth(4).fill('10'); await nums.nth(2).fill('7'); await p.waitForTimeout(200);
console.log('t(1)=7>T? t=(7,9,10):', await regime(), '| adv:', await advWarn());
// Empty
await nums.nth(2).fill(''); await p.waitForTimeout(200);
console.log('EMPTY t1:', await regime(), '| expl:', await crowd.getByText('A stayer gets').innerText(), '| reset disabled:', await crowd.getByRole('button', { name: 'Reset to paper values' }).isDisabled());
await crowd.getByRole('button', { name: 'Reset to paper values' }).click();
console.log('after reset:', await crowd.getByText('A stayer gets').innerText(), '|', await regime());

// POLICY
const pol = p.locator('#figure-9');
const ledger = async () => (await Promise.all(['close', 'ordinary', 'blowout'].map((s) => pol.getByTestId('policy-state-' + s).innerText()))).map((x) => x.replace(/\s+/g, ' ')).join(' || ');
const totals = async () => `${await pol.getByTestId('policy-total-base').innerText()} vs ${await pol.getByTestId('policy-total-policy').innerText()} | ${await pol.getByTestId('policy-verdict').innerText()}`;
const pwarn = async () => (await pol.getByTestId('policy-warning').count()) ? (await pol.getByTestId('policy-warning').innerText()).replace(/\s+/g, ' ') : '-';
const names = ['Base model', 'Post-game events', 'Faster post-game exit', 'Close exits until the final out', 'Cap the early exit', 'Rotating early-exit signal'];
await pol.scrollIntoViewIfNeeded();
for (const name of names) {
  await pol.getByRole('button', { name, exact: true }).click();
  await p.waitForTimeout(150);
  console.log('\nPOLICY', name, '\n ', await ledger(), '\n ', await totals(), '\n  W/L:', await pol.getByTestId('policy-winners').innerText(), '\n  COND:', await pol.getByTestId('policy-condition').innerText(), '\n  WARN:', await pwarn());
  await pol.screenshot({ path: S + `r2-1440-policy-${name.replace(/\W+/g, '-')}.png` });
}
await pol.getByText('Advanced: size of the change').click();
const slider = pol.getByLabel('Size of the policy change in utils');
for (const name of names.slice(1, 5)) {
  await pol.getByRole('button', { name, exact: true }).click();
  for (const d of ['0.5', '1', '1.1', '2', '3']) {
    await slider.fill(d); await p.waitForTimeout(120);
    console.log(`${name} Δ=${d}: ${(await ledger()).slice(0, 400)} | ${await totals()} | WARN: ${await pwarn()}`);
  }
  if (name === 'Cap the early exit') { await slider.fill('1'); await p.waitForTimeout(100); await pol.screenshot({ path: S + 'r2-1440-policy-cap-delta1.png' }); await slider.fill('3'); await p.waitForTimeout(100); await pol.screenshot({ path: S + 'r2-1440-policy-cap-delta3.png' }); }
}
await slider.fill('1.5');
// Probabilities
await pol.getByRole('button', { name: 'Close exits until the final out', exact: true }).click();
const pr = (s) => pol.getByLabel(`Probability of ${s}`);
await pr('blowout').fill('0.8'); await p.waitForTimeout(100);
console.log('\nPROB blowout=0.8:', await pol.locator('fieldset').nth(1).innerText().then((x) => x.replace(/\s+/g, ' ')), '|', await totals());
await pr('ordinary').fill('0.06'); await p.waitForTimeout(100);
console.log('PROB ordinary=0.06:', await pol.locator('fieldset').nth(1).innerText().then((x) => x.replace(/\s+/g, ' ')), '|', await totals());
await pr('close').fill('1'); await p.waitForTimeout(100);
console.log('PROB close=1:', await pol.locator('fieldset').nth(1).innerText().then((x) => x.replace(/\s+/g, ' ')), '|', await totals());
await pr('ordinary').fill('0.33'); await p.waitForTimeout(100);
console.log('PROB close=1 then ordinary=.33:', await pol.locator('fieldset').nth(1).innerText().then((x) => x.replace(/\s+/g, ' ')));
for (let i = 0; i < 20; i++) { await pr(['close', 'ordinary', 'blowout'][i % 3]).fill(String((i * 0.137) % 1).slice(0, 4)); }
console.log('PROB after 20 random moves:', await pol.locator('fieldset').nth(1).innerText().then((x) => x.replace(/\s+/g, ' ')));

console.log('\nEXTERNAL REQUESTS:', external.length, external.slice(0, 5));
console.log('CONSOLE ERRORS/WARNINGS:', errors.length, errors.slice(0, 5));
await b.close();
