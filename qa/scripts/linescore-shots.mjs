import { chromium } from '@playwright/test';
const b = await chromium.launch();
for (const [w, h] of [[1920, 1080], [1440, 900], [390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto('http://localhost:4240/#article-start', { waitUntil: 'networkidle' });
  await p.waitForTimeout(800);
  const pause = p.getByRole('button', { name: /Pause scoreboard/ });
  if (await pause.count()) await pause.click();
  console.log(w, 'overflowX', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth));
  // cycle: unpause until each state shows
  for (const s of ['Close game', 'Ordinary game', 'Blowout']) {
    for (let i = 0; i < 6; i++) {
      const cur = await p.evaluate(() => [...document.querySelectorAll('section[aria-label^="Bottom"] p[aria-hidden]')].map((e) => e.textContent).join('|') + [...document.querySelectorAll('section[aria-label^="Bottom"] [aria-hidden] span')].map((e) => e.textContent).join('|'));
      if (cur.toLowerCase().includes(s.toLowerCase())) break;
      await p.getByRole('button', { name: /(Play|Pause) scoreboard/ }).click();
      await p.waitForTimeout(4700);
      await p.getByRole('button', { name: /(Play|Pause) scoreboard/ }).click();
    }
    await p.screenshot({ path: `qa/screenshots/linescore-${s.split(' ')[0].toLowerCase()}-${w}.png` });
  }
  await p.close();
}
await b.close();
