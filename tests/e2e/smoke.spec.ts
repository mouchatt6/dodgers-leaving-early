import { expect, test } from '@playwright/test';

const PATH = process.env.SMOKE_PATH ?? '/';

test('interactives: paper numbers appear', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto(PATH);
  await expect(page).toHaveTitle(/Leaving the Dodgers Game Early/);

  const crowd = page.locator('#figure-4').getByTestId('crowd-sim');
  const policy = page.locator('#figure-9').getByTestId('policy-whatif');
  await expect(crowd).toBeVisible();
  await expect(policy).toBeVisible();

  // Crowd simulation: ordinary game, nobody leaves -> crowd adjusts to 1 leaver.
  await crowd.getByRole('button', { name: 'Ordinary game' }).click();
  await expect(crowd.getByTestId('crowdsim-leavers')).toHaveText('0');
  await expect(crowd.getByRole('status')).toHaveText('NOT AN EQUILIBRIUM');
  await crowd.getByRole('button', { name: 'Let the crowd adjust' }).click();
  await expect(crowd.getByRole('status')).toHaveText('NASH EQUILIBRIUM', { timeout: 10_000 });
  await expect(crowd.getByTestId('crowdsim-leavers')).toHaveText('1');

  // Blowout: the crowd adjusts to 2 leavers.
  await crowd.getByRole('button', { name: 'Blowout' }).click();
  await crowd.getByRole('button', { name: 'Let the crowd adjust' }).click();
  await expect(crowd.getByRole('status')).toHaveText('NASH EQUILIBRIUM', { timeout: 10_000 });
  await expect(crowd.getByTestId('crowdsim-leavers')).toHaveText('2');
  await expect(crowd.getByTestId('crowdsim-total')).toHaveText('−13');

  // Play animation runs and settles.
  await crowd.getByRole('button', { name: 'Play the 8th and 9th' }).click();
  await expect(crowd.getByTestId('crowdsim-phase')).toContainText(/Post-game/, { timeout: 15_000 });

  // Policy what-if: the signal lifts the blowout total from -13 to -12.
  await policy.getByRole('button', { name: 'Rotating early-exit signal' }).click();
  const blowout = policy.getByTestId('policy-state-blowout');
  await expect(blowout).toContainText('−13');
  await expect(blowout).toContainText('−12');

  expect(errors).toEqual([]);
});

test('keyboard: 3 jumps to the third inning', async ({ page }) => {
  test.skip(PATH !== '/', 'needs the assembled page');
  await page.goto(PATH);
  await page.keyboard.press('3');
  await expect(page.locator('#inning-3')).toBeInViewport();
});
