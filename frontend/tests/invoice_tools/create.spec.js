import { test, expect } from '@playwright/test';
import API_SERVICE_RESET from "../config";

function create(name, amount, alert) {
  test(name, async ({ page }) => {
    await API_SERVICE_RESET.post('');
    test.setTimeout(1200000);

    await page.goto('/invoices_tools', { waitUntil: 'networkidle' });
    await page.getByRole('link', { name: 'Invoice Tools' }).click();

    if (name === 'callBack') {
      await page.locator('#switchShop').click();
      await page.getByRole('button', { name: 'Add new shop' }).click();
      await page.getByPlaceholder('Shop name').click();
      await page.getByPlaceholder('Shop name').fill('max');
      await page.getByPlaceholder('Your current password').click();
      await page.getByPlaceholder('Your current password').fill('max');
      await page.getByRole('button', { name: 'Create shop' }).click();
      await page.locator('#switchShop').click();
      await page.locator('#max').click();
      await page.locator('#close').click();
    }

    await page.getByRole('button', { name: 'Create' }).click();
    await page.getByRole('button', { name: 'All currencies' }).click();
    await page.getByRole('button', { name: 'USDTTRC20' }).click();
    await page.getByPlaceholder('123').first().fill(amount);
    await page.getByPlaceholder('123').nth(1).fill('1000');
    await page.getByRole('button', { name: 'Create invoice link' }).click();
    await expect(page.getByRole('alert')).toContainText(alert);
  });
}

create('createSuccessfully', '100', 'New invoice link was successfully created');
create('createError', '', 'Amount: This field is required.');
create('callBack', '100', 'webhook should not be empty');
