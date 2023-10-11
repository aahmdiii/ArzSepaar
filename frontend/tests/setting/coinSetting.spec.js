import API_SERVICE_RESET from '../config';

const { test, expect } = require('@playwright/test');

function coinSetting(name, coin) {
  test(name, async ({ page }) => {
    await API_SERVICE_RESET.post('');
    test.setTimeout(1200000);

    await page.goto('/setting');
    await page.getByRole('link', { name: 'Setting' }).click();
    await page.getByRole('button', { name: 'Coin Settings' }).click();

    await page.waitForSelector(`#${coin}`);
    await page.locator(`#${coin}`).click();

    await page.goto('https://dev-zion-merchant.devastation.ru/invoice/dcc4bc3d-f7b5-48de-a4a9-ce7731a244be');

    await page.getByPlaceholder('BTC, ETC, USDT...').fill(coin);

    if (name === 'coinSettingActive') {
      await expect(page.locator('#coins')).toContainText(coin, { timeout: 50000 });
    } else {
      await expect(page.locator('#coins')).toBeEmpty();
    }
  });
}

coinSetting('coinSettingDeActive', 'LTC');
coinSetting('coinSettingActive', 'ZEC');
