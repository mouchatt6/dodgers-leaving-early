import { chromium, webkit } from '@playwright/test';
const URL = process.argv[2] ?? 'https://dodgers-leaving-early.vercel.app/';
const results = [];
async function run(name, browserType, fn, ctxOpts = {}) {
  let b;
  try { b = await browserType.launch(); } catch (e) { results.push([name, 'browser unavailable']); return; }
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, ...ctxOpts });
  const p = await ctx.newPage();
  try { results.push([name, await fn(p)]); } catch (e) { results.push([name, 'ERR ' + e.message.split('\n')[0]]); }
  await b.close();
}
const wheel = async (p) => { await p.mouse.move(700, 450); await p.mouse.wheel(0, 1500); await p.waitForTimeout(600); return p.evaluate(() => ({ y: Math.round(scrollY), locked: document.documentElement.classList.contains('landing-locked'), hash: location.hash })); };

await run('chrome fresh, wait 3s', chromium, async (p) => { await p.goto(URL); await p.waitForTimeout(3000); return wheel(p); });
await run('chrome wheel right at DOMContentLoaded', chromium, async (p) => { await p.goto(URL, { waitUntil: 'domcontentloaded' }); return wheel(p); });
await run('chrome reload after Read the article', chromium, async (p) => {
  await p.goto(URL); await p.waitForTimeout(1500);
  await p.getByRole('link', { name: 'Read the article' }).click(); await p.waitForTimeout(2200);
  await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await p.reload(); await p.waitForTimeout(2000);
  const at = await p.evaluate(() => ({ y: Math.round(scrollY), hash: location.hash }));
  return { afterReload: at, ...(await wheel(p)) };
});
await run('chrome scroll back up after reading', chromium, async (p) => {
  await p.goto(URL); await p.waitForTimeout(1500);
  await p.getByRole('link', { name: 'Read the article' }).click(); await p.waitForTimeout(2200);
  await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(300);
  return wheel(p);
});
await run('webkit fresh, wait 3s', webkit, async (p) => { await p.goto(URL); await p.waitForTimeout(3000); return wheel(p); });
await run('mobile touch (chromium, iPhone-ish)', chromium, async (p) => {
  await p.goto(URL); await p.waitForTimeout(3000);
  const c = await p.context().newCDPSession(p);
  await c.send('Input.synthesizeScrollGesture', { x: 190, y: 600, yDistance: -800, speed: 1200 });
  await p.waitForTimeout(600);
  return p.evaluate(() => ({ y: Math.round(scrollY), locked: document.documentElement.classList.contains('landing-locked') }));
}, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
for (const [n, r] of results) console.log(n.padEnd(42), JSON.stringify(r));
