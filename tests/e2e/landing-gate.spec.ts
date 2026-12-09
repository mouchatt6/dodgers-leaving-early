import { expect, test } from '@playwright/test';

const scrollY = (page: import('@playwright/test').Page) => page.evaluate(() => Math.round(window.scrollY));

test('landing gate: wheel, keys and touch cannot scroll past the title page', async ({ page }) => {
  await page.goto('/');
  await page.mouse.move(700, 400);
  await page.mouse.wheel(0, 1200);
  await page.keyboard.press('PageDown');
  await page.keyboard.press('Space');
  await page.keyboard.press('End');
  await page.waitForTimeout(400);
  expect(await scrollY(page)).toBe(0);

  // "Read the article" opens the gate and glides down; afterwards the page scrolls normally.
  await page.getByRole('link', { name: 'Read the article' }).click();
  await expect.poll(() => page.evaluate(() => Math.round(document.getElementById('article-start')!.getBoundingClientRect().top)), { timeout: 4000 }).toBeLessThanOrEqual(60);
  const before = await scrollY(page);
  await page.mouse.wheel(0, 800);
  await expect.poll(() => scrollY(page)).toBeGreaterThan(before + 200);
});

test('landing gate: Simulation button still goes to the sub-page', async ({ page }) => {
  await page.goto('/');
  await page.locator('.landing__actions').getByRole('link', { name: 'Simulation' }).click();
  await expect(page).toHaveURL(/\/simulation\/$/);
});

test('landing gate: deep links and deliberate navigation are never blocked', async ({ page }) => {
  // Deep link (the simulation page's "Back to the article" target) lands on the inning.
  await page.goto('/#inning-3');
  await expect.poll(() => page.evaluate(() => Math.round(document.getElementById('inning-3')!.getBoundingClientRect().top)), { timeout: 4000 }).toBeLessThan(200);
  await page.mouse.wheel(0, 600);
  await expect.poll(() => scrollY(page)).toBeGreaterThan(1000);

  // Inning key from the gated landing.
  await page.goto('/');
  await page.waitForTimeout(300);
  await page.keyboard.press('5');
  await expect.poll(() => page.evaluate(() => Math.round(document.getElementById('inning-5')!.getBoundingClientRect().top)), { timeout: 4000 }).toBeLessThan(200);

  // Nav inning link from the gated landing.
  await page.goto('/');
  await page.waitForTimeout(300);
  await page.locator('.inning-nav').getByRole('link', { name: '2', exact: true }).click();
  await expect.poll(() => page.evaluate(() => Math.round(document.getElementById('inning-2')!.getBoundingClientRect().top)), { timeout: 4000 }).toBeLessThan(200);
});

test('landing gate: scrolling during page load and after a reload is still blocked', async ({ page }) => {
  // Wheel as early as possible, before the app hydrates.
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.mouse.move(700, 450);
  await page.mouse.wheel(0, 1500);
  await page.waitForTimeout(600);
  expect(await scrollY(page)).toBe(0);

  // Read the article, go back to the top, reload: the title page is gated again.
  await page.getByRole('link', { name: 'Read the article' }).click();
  await page.waitForTimeout(2200);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.reload();
  await page.waitForTimeout(800);
  await page.mouse.move(700, 450);
  await page.mouse.wheel(0, 1500);
  await page.waitForTimeout(600);
  expect(await scrollY(page)).toBe(0);
});
