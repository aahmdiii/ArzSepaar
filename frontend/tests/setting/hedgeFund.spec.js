const { test, expect } = require('@playwright/test');
import axios from "axios";

const options = {
  method: 'POST',
  url: 'https://dev-zion.devastation.ru/api/data/reset/',
  headers: {Authorization: 'Test Aa123456!'}
};


test("hedgeFund", async ({ page }) => {
  await axios.request(options);
  test.setTimeout(1200000);

  await page.goto('/setting');
  await page.getByRole('link', { name: 'Setting', exact: true }).click();
  await page.getByRole('button', { name: 'Hedge fund' }).click();
  await new Promise((r) => setTimeout(r, 10000));

  await page.getByText('Toggle').click();
  await page.getByRole('button', { name: 'Edit' }).click({timeout:50000});

  await page.getByPlaceholder('BTC, ETC, USDT...').fill('LTC');
  await expect(page.locator('#coins')).toContainText('LTC', {timeout:50000});

  await page.locator('#LTC').click();
  await page.locator('.svg-inline--fa').click();

  await expect(page.locator('#coinsToExchange')).toContainText('LTC', {timeout:50000});
});
