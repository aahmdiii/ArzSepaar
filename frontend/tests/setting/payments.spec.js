import { test, expect } from '@playwright/test';

const coins = [
  {
    name:'USDTTRC20',
    amountShop: '100.00000',
    amountClientShop:'101.000000',
    amountShopClient:'111.067106',
    amountClientClient:'112.067106',
  },
  {
    name:'DOGE',
    amountShop:'856544.951059',
    amountClientShop:'856544.951059',
    amountShopClient:'856544.951059',
    amountClientClient:'856544.951059',
  },
]

function commission(name, coin, item1, item2, amount) {
  test(name, async ({ page}) => {
    test.setTimeout(1200000);

    await page.goto('/setting');

    await page.getByRole('link', { name: 'Setting' }).click();
    await page.getByRole('button', { name: 'Payments' }).click();
    await page.waitForSelector(`#${coin}_commission_paid_by_user_${item1}`);

    await page.locator(`#${coin}_commission_paid_by_user_${item1}`).click();
    await page.locator(`#${coin}_fee_paid_by_user_${item2}`).click({timeout: 50000});
    await new Promise((r) => setTimeout(r, 10000));

    await page.goto('/pay/');

    await page.locator('#shop-select').click();
    await page.locator('#eBay').click();
    await page.locator('#currency-select').click();
    await page.getByRole('button', { name: 'USDT (TRC20)', exact: true }).click();
    await page.getByPlaceholder('amount').fill('100');
    await page.getByRole('button', { name: 'Confirm' }).click();

    await page.getByRole('button', { name: 'All' }).click();
    await page.locator(`#${coin}`).click();

    await page.waitForSelector('#amount');
    await expect(page.locator('#amount')).toContainText(amount,{ timeout: 50000 });
  });
}

for(let i= 0; i<coins.length; i++) {
  commission(
    `${coins[i].name}-Shop-Shop`,
    coins[i].name,
    'Shop',
    'Shop',
    coins[i].amountShop,
  );

  commission(
    `${coins[i].name}-Shop-Client`,
    coins[i].name,
    'Shop' ,
    'Client',
    coins[i].amountShopClient,
  );

  commission(
    `${coins[i].name}-Client-Shop`,
    coins[i].name,
    'Client',
    'Shop',
    coins[i].amountClientShop,
  );

  commission(
    `${coins[i].name}-Client-Client`,
    coins[i].name,
    'Client',
    'Client',
    coins[i].amountClientClient,
  );
}
