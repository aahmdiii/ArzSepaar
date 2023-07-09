import { test, expect } from '@playwright/test';

  const coins = [
    {
      coin: 'LTC',
      sum: '26.26',
    },
    {
      coin: 'DOGE',
      sum: '4136062.32',
    },
    {
      coin: 'TRX',
      sum: '4188664.26',
    },
    {
      coin: 'BUSDBEP20',
      sum: '27318.42',
    },
    {
      coin: 'USDTTRC20',
      sum: '27552.69',
    },
    {
      coin: 'USDTERC20',
      sum: '34880.07',
    },
    {
      coin: 'ZEC',
      sum: '6751.73',
    },
    {
      coin: 'USDCERC20',
      sum: '31831.05',
    },
    {
      coin: 'DASH',
      sum: '6577.67',
    },
    {
      coin: 'BNB',
      sum: '122.53',
    },
    {
      coin: 'BTC',
      sum: '0.99',
    },
    {
      coin: 'BCH',
      sum: '2360.12',
    },
    {
      coin: 'ETH',
      sum: '15.36',
    },
    {
      coin: 'XRP',
      sum: '620039.94',
    },
  ]


test('availableBalanceCoin', async ({ page }) => {
  test.setTimeout(1200000);

  await page.goto('/wallet');

  await page.getByRole('link', { name: 'Wallet', exact: true }).click();
  await page.waitForSelector('#BTC');
  for (const coin in coins) {
    await expect(page.locator(`#${coins[coin].coin}`)).toContainText(`${coins[coin].coin} ${coins[coin].sum}`)
  }
});

