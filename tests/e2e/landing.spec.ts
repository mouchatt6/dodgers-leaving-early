import { expect, test } from '@playwright/test';

test('landing: title, authors, date and the two ways in', async ({ page }) => {
  await page.goto('/');
  const landing = page.locator('section.landing');
  await expect(landing.getByRole('heading', { level: 1 })).toHaveText(
    'Leaving the Dodgers Game Early: A Game-Theoretic Model of Beating the Traffic',
  );
  await expect(landing.locator('.landing__authors')).toHaveText('Moulik Chatterjee, Andrew Chen, Devansh Mishra');
  await expect(landing.locator('.landing__date')).toHaveText('December 2026');
  // The course name appears only in the citation panel (citation metadata), nowhere else on the page.
  const outsideCitation = await page.evaluate(() => {
    const clone = document.body.cloneNode(true) as HTMLElement;
    clone.querySelector('#appendix-cite')?.remove();
    clone.querySelectorAll('script').forEach((el) => el.remove());
    return /Math 167|UCLA/.test(clone.textContent ?? '');
  });
  expect(outsideCitation).toBe(false);

  // Buttons: "Read the article" first (left), then "Simulation".
  const buttons = landing.locator('.landing__actions a');
  await expect(buttons).toHaveText(['Read the article', 'Simulation']);

  await landing.getByRole('link', { name: 'Read the article' }).click();
  await expect(page).not.toHaveURL(/#/); // the URL stays clean so a reload returns to the gated title page
  await expect
    .poll(() => page.evaluate(() => Math.round(document.getElementById('article-start')!.getBoundingClientRect().top)))
    .toBeLessThanOrEqual(60);

  await page.goto('/');
  await landing.getByRole('link', { name: 'Simulation' }).click();
  await expect(page).toHaveURL(/\/simulation\/$/);
  await expect(page.getByTestId('crowd-sim')).toBeVisible();
});
