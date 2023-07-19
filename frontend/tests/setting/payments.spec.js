import { test, expect } from '@playwright/test';
import axios from "axios";

const options = {
  method: 'POST',
  url: 'https://dev-zion.devastation.ru/api/data/reset/',
  headers: {Authorization: 'Test Aa123456!'}
};

const coins = [
  {
    name:'USDTTRC20',
    amountShop: '100.00000',
    amountClientShop:'101.000000',
    amountShopClient:'111.067106',
    amountClientClient:'112.067106',
  },
  // {
  //   name:'DOGE',
  //   amountShop:'856544.951059',
  //   amountClientShop:'856544.951059',
  //   amountShopClient:'856544.951059',
  //   amountClientClient:'856544.951059',
  // },
  {
    name:'BNB',
    amountShop:'0.397286',
    amountClientShop:'0.409205',
    amountShopClient:'0.397349',
    amountClientClient:'0.409268',
  },
  {
    name:'BUSDBEP20',
    amountShop:'100.017511',
    amountClientShop:'101.017686',
    amountShopClient:'100.076471',
    amountClientClient:'101.076646',
  },
  // {
  //   name:'DASH',
  //   amountShop:'100.017511',
  //   amountClientShop:'101.017686',
  //   amountShopClient:'100.076471',
  //   amountClientClient:'101.076646',
  // },
  {
    name:'ETH',
    amountShop:'0.051490',
    amountClientShop:'0.053035',
    amountShopClient:'0.052603',
    amountClientClient:'0.054148',
  },
  {
    name:'TRX',
    amountShop:'1228.496353',
    amountClientShop:'1265.351244',
    amountShopClient:'1229.496353',
    amountClientClient:'1266.351244',
  },
  {
    name:'USDCERC20',
    amountShop:'100.039222',
    amountClientShop:'101.039615',
    amountShopClient:'109.395223',
    amountClientClient:'110.395616',
  },
  {
    name:'USDTERC20',
    amountShop:'100.000000',
    amountClientShop:'101.000000',
    amountShopClient:'109.075925',
    amountClientClient:'110.075925',
  },
]

function commission(name, coin, item1, item2, amount) {
  test(name, async ({ page}) => {
    await axios.request(options);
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
