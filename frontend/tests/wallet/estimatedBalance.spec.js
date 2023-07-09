import { test, expect } from '@playwright/test';

test('estimatedBalance', async ({ page }) => {
  test.setTimeout(1200000);

  await page.goto('/wallet');

  await page.getByRole('link', { name: 'Wallet', exact: true }).click();
  await page.waitForSelector('#estimatedBalanceWallet');

  await expect(page.locator('#estimatedBalanceWallet')).toContainText('431,994$',{ timeout: 50000 });
});
