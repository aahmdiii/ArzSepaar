import { test, expect } from '@playwright/test';

test('link', async ({ page }) => {
  test.setTimeout(1200000);

  await page.goto('/invoices_tools', { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: 'Invoice Tools' }).click();

  await page.waitForSelector('tr:nth-child(1)')
  const firstRow = page.locator('tr:nth-child(1)');
  await firstRow.locator(
    `td:nth-child(4)`).click();

  await expect(page.getByRole('alert')).toContainText('Invoice Url copied to clipboard', { timeout: 50000 });
  await page.goto('http://localhost:3000/payment/?id=6337beda-989c-4cc0-bf34-9c680bbd7dd0');
  await expect(page.locator('#amountOfPayment')).toContainText('123.00$');
});

