const { test, expect } = require('@playwright/test');
import axios from "axios";

const options = {
  method: 'POST',
  url: 'https://dev-zion.devastation.ru/api/data/reset/',
  headers: {Authorization: 'Test Aa123456!'}
};

function coinSetting(name) {
  test(name, async ({ page }) => {
    await axios.request(options);
    test.setTimeout(1200000);

    await page.goto('/setting');
    await page.getByRole('link', { name: 'Setting' }).click();
    await page.getByRole('button', { name: 'Coin Settings' }).click();

    await page.waitForSelector('#LTC');
    await page.locator('#LTC').click();
    await new Promise((r) => setTimeout(r, 10000));

    await page.goto('/pay');
    await page.locator('#shop-select').click();
    await page.locator('#eBay').click();
    await page.locator('#currency-select').click();
    await page.getByRole('button', { name: 'USDT (TRC20)', exact: true }).click();
    await page.getByPlaceholder('amount').fill('1');
    await page.getByRole('button', { name: 'Confirm' }).click();

    await page.getByPlaceholder('BTC, ETC, USDT...').fill('LTC');

    if (name === 'coinSettingActive') {
      await expect(page.locator('#coins')).toContainText('LTC', {timeout:50000});
    }
    else{
      await expect(page.locator('#coins')).toBeEmpty();
    }
  });
}

coinSetting('coinSettingDeActive');
coinSetting('coinSettingActive');
