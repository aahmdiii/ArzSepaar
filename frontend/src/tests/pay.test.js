// eslint-disable-next-line import/no-extraneous-dependencies
import { firefox } from 'playwright';
import { expect, test } from '@playwright/test';

const base = 'http://localhost:3000';

const prefix = 'coin';
const networks = [
  'Dogecoin DOGE',
  'Litecoin LTC',
  'Tether USDT (TRC20)',
  'Tron TRX',
  'Bitcoin Cash',
  'Bitcoin BTC',
  'Zcash ZEC',
  'Dash DASH',
  'Tether USDT (ERC20)',
  'Ethereum ETH',
  'USD Coin USDC (ERC20)',
  'BNB BNB',
  'Binance USD BUSD (BEP20)',
];

// eslint-disable-next-line
for (const network in networks) {
  test(`network:=> ${networks[network]}`, async ({ page }) => {
    const browser = await firefox.launch({
      headless: false,
    });
    const context = await browser.newContext();
    await page.goto(`${base}/pay`);

    const roleGetter = (role, name, exact) => page.getByRole(role, { name, exact });

    await roleGetter('button', 'Select shop')
      .getByRole('button', { name: 'Select shop', exact: true })
      .filter({ hasText: 'Select shop' }).click();

    await roleGetter('button', 'eBay', true).click();

    await roleGetter('button', 'Select currency')
      .getByRole('button', { name: 'Select currency', exact: true })
      .filter({ hasText: 'Select currency' }).click();
    await roleGetter('button', 'USDT (ERC20)', true).click();

    await page.getByPlaceholder('amount').click();
    await page.getByPlaceholder('amount').fill('15');

    await roleGetter('button', 'Confirm').click();
    await roleGetter('button', `${prefix} ${networks[network]}`).click();

    const url = `${base}/payment/?id=undefined`;
    await expect(page.url()).not.toBe(url);

    await context.close();
    await browser.close();
  });
}
