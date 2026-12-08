import { expect, test } from '@playwright/test';

test('simulation sub-page: standalone crowd simulation works', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto('/simulation/');
  await expect(page).toHaveTitle(/Crowd and traffic simulation/);
  await expect(page.getByRole('heading', { level: 1, name: 'Crowd and traffic simulation' })).toBeVisible();

  const crowd = page.getByTestId('crowd-sim');
  await expect(crowd).toBeVisible();
  await crowd.getByRole('button', { name: 'Ordinary game' }).click();
  await crowd.getByRole('button', { name: 'Let the crowd adjust' }).click();
  await expect(crowd.getByRole('status')).toHaveText('NASH EQUILIBRIUM', { timeout: 10_000 });
  await expect(crowd.getByTestId('crowdsim-leavers')).toHaveText('1');

  // Assets resolve from the sub-path (PDF link, fonts, styles).
  const pdf = await page.request.get(new URL(await page.getByRole('link', { name: 'PDF' }).getAttribute('href') ?? '', page.url()).href);
  expect(pdf.status()).toBe(200);

  // Back link returns to the 3rd inning of the article.
  await page.getByRole('link', { name: /Back to the article/ }).click();
  await expect(page).toHaveURL(/#inning-3$/);
  await expect(page.locator('#figure-4')).toBeVisible();

  expect(errors).toEqual([]);
});

test('article links to the simulation sub-page', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Open the simulation on its own page →' }).click();
  await expect(page).toHaveURL(/\/simulation\/$/);
  await expect(page.getByTestId('crowd-sim')).toBeVisible();
});
