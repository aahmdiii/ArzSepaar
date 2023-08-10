import { test, expect } from '@playwright/test';
import API_SERVICE_RESET from "../config";

  const coins = [
    {
      coin: 'BUSDBEP20',
      sum: '545.01',
    },
    {
      coin: 'USDTTRC20',
      sum: '1014.32',
    },
    {
      coin: 'BNB',
      sum: '0.01',
    },
  ]


test('availableBalanceCoin', async ({ page }) => {
  await API_SERVICE_RESET.post('');
  test.setTimeout(1200000);

  await page.goto('/wallet');

  await page.getByRole('link', { name: 'Wallet', exact: true }).click();
  await page.waitForSelector('#BNB');
  for (const coin in coins) {
    await expect(page.locator(`#${coins[coin].coin}`)).toContainText(`${coins[coin].coin} ${coins[coin].sum}`)
  }
});

