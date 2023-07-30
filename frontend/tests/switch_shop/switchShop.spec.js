const { test, expect } = require('@playwright/test');
const axios = require("axios");

const options = {
  method: 'POST',
  url: 'https://dev-zion.devastation.ru/api/data/reset/',
  headers: {Authorization: 'Test Aa123456!'}
};

test('switchShop', async ({ page }) => {
  await axios.request(options);
  test.setTimeout(1200000);

  await page.goto('http://localhost:3000/');

  await page.locator('#switchShop').click();
  await page.locator('#Netflix').click();
  await expect(page.locator('#Netflix')).toContainText('Current shop',{ timeout: 50000 });
  await expect(page.locator('#switchShop')).toContainText('Netflix',{ timeout: 50000 });
});
