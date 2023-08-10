const { test, expect } = require('@playwright/test');
const API_SERVICE_RESET = require("../config");

function coinSetting(name, coin) {
  test(name, async ({ page }) => {
    await API_SERVICE_RESET.post('');
    test.setTimeout(1200000);

    await page.goto('/setting');
    await page.getByRole('link', { name: 'Setting' }).click();
    await page.getByRole('button', { name: 'Coin Settings' }).click();

    await page.waitForSelector(`#${coin}`);
    await page.locator(`#${coin}`).click();

    await page.goto('/pay');
    await page.locator('#shop-select').click();
    await page.locator('#eBay').click();
    await page.locator('#currency-select').click();
    await page.getByRole('button', { name: 'USDT (TRC20)', exact: true }).click();
    await page.getByPlaceholder('amount').fill('1');
    await page.getByRole('button', { name: 'Confirm' }).click();

    await page.getByPlaceholder('BTC, ETC, USDT...').fill(coin);

    if (name === 'coinSettingActive') {
      await expect(page.locator('#coins')).toContainText(coin, {timeout:50000});
    }
    else{
      await expect(page.locator('#coins')).toBeEmpty();
    }
  });
}

coinSetting('coinSettingDeActive', 'ZEC');
coinSetting('coinSettingActive', 'LTC');
