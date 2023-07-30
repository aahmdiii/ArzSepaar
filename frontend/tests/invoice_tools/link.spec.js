import { test, expect } from '@playwright/test';
import axios from "axios";

const options = {
  method: 'POST',
  url: 'https://dev-zion.devastation.ru/api/data/reset/',
  headers: {Authorization: 'Test Aa123456!'}
};

test('link', async ({ page }) => {
  await axios.request(options);
  test.setTimeout(1200000);

  await page.goto('/invoices_tools', { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: 'Invoice Tools' }).click();

  await page.waitForSelector('tr:nth-child(1)')
  const firstRow = page.locator('tr:nth-child(1)');
  await firstRow.locator(
    `td:nth-child(4)`).click();

  await expect(page.getByRole('alert')).toContainText('Invoice Link copied to clipboard', { timeout: 50000 });
  await page.goto('http://localhost:3000/payment/?id=39e6d863-d9a5-4f64-b206-211fe8f2eb39');
  await page.locator('#amountOfPayment').click();
  await expect(page.locator('#amountOfPayment')).toContainText('450.00$');
});

