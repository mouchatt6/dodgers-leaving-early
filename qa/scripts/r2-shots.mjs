// QA round 2 screenshots: hero + figures 2, 4, 7, 9, 10 at three sizes, reduced motion and presenter mode.
import { chromium } from '@playwright/test';
const URL = 'http://localhost:4210/';
const S = 'qa/screenshots/';
const b = await chromium.launch();
const sizes = [[1920, 1080], [1440, 900], [390, 844]];
const figs = ['figure-2', 'figure-4', 'figure-7', 'figure-9', 'figure-10'];
const report = [];
for (const [w, h] of sizes) {
  for (const rm of ['no-preference', 'reduce']) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: rm, deviceScaleFactor: w === 390 ? 2 : 1 });
    const p = await ctx.newPage();
    await p.goto(URL, { waitUntil: 'networkidle' });
    const tag = `r2-${w}${rm === 'reduce' ? '-rm' : ''}`;
    await p.screenshot({ path: `${S}${tag}-hero.png` });
    await p.keyboard.press('a'); await p.waitForTimeout(300);
    const ov = await p.evaluate(() => {
      const out = [];
      const vw = document.documentElement.clientWidth;
      for (const el of document.querySelectorAll('main *')) {
        const r = el.getBoundingClientRect();
        if (r.width && r.right > vw + 1 && getComputedStyle(el).position !== 'fixed') out.push(`${el.tagName}.${el.className?.baseVal ?? el.className} right=${Math.round(r.right)}`);
      }
      return { docW: document.documentElement.scrollWidth, vw, over: out.slice(0, 8) };
    });
    report.push(`${tag} horizontal overflow: docW=${ov.docW} vw=${ov.vw} ${JSON.stringify(ov.over)}`);
    for (const f of figs) {
      await p.evaluate((id) => document.getElementById(id).scrollIntoView({ behavior: 'instant', block: 'start' }), f);
      await p.waitForTimeout(400);
      if (rm === 'no-preference' || f === 'figure-4') await p.locator('#' + f).screenshot({ path: `${S}${tag}-${f}.png` });
      if (f === 'figure-4' || f === 'figure-9') await p.screenshot({ path: `${S}${tag}-${f}-viewport.png` });
    }
    if (rm === 'reduce') {
      const crowd = p.locator('#figure-4');
      await crowd.getByRole('button', { name: 'Blowout', exact: true }).click();
      await crowd.getByRole('button', { name: 'Let the crowd adjust' }).click();
      await p.waitForTimeout(300);
      report.push(`${tag} reduced adjust -> ${await crowd.getByTestId('crowd-sim').getByRole('status').innerText()} leavers=${await crowd.getByTestId('crowdsim-leavers').innerText()} live="${await crowd.getByTestId('crowdsim-live').innerText()}"`);
      await crowd.getByRole('button', { name: 'Play the 8th and 9th' }).click();
      await p.waitForTimeout(300);
      await crowd.screenshot({ path: `${S}${tag}-figure-4-played.png` });
    }
    if (w !== 390 && rm === 'no-preference') {
      await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await p.keyboard.press('p');
      await p.waitForTimeout(400);
      await p.screenshot({ path: `${S}${tag}-presenter-hero.png` });
      for (const f of ['figure-2', 'figure-4', 'figure-9']) {
        await p.evaluate((id) => document.getElementById(id).scrollIntoView({ behavior: 'instant', block: 'start' }), f);
        await p.waitForTimeout(400);
        await p.screenshot({ path: `${S}${tag}-presenter-${f}.png` });
      }
      const sizesPx = await p.evaluate(() => ['[data-testid=policy-winners]', '[data-testid=policy-verdict]', '[data-testid=crowdsim-phase]', '[data-testid=policy-state-blowout]'].map((s) => `${s}:${getComputedStyle(document.querySelector(s)).fontSize}`));
      report.push(`${tag} presenter font sizes ${sizesPx.join(' ')}`);
      const svgH = await p.evaluate(() => Math.round(document.querySelector('#figure-4 svg').getBoundingClientRect().height));
      report.push(`${tag} presenter fig4 stadium svg height ${svgH}`);
      await p.keyboard.press('p');
    }
    await ctx.close();
  }
}
console.log(report.join('\n'));
await b.close();
