import { test, expect } from '@playwright/test';
import API_SERVICE_RESET from '../config';

test('estimatedBalance', async ({ page }) => {
  await API_SERVICE_RESET.post('');
  test.setTimeout(1200000);

  await page.goto('/wallet');

  await page.getByRole('link', { name: 'Wallet', exact: true }).click();
  await page.waitForSelector('#estimatedBalanceWallet');

  await expect(page.locator('#estimatedBalanceWallet')).toContainText('1,563$', { timeout: 50000 });
});
