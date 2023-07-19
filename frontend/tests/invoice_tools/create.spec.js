import { test, expect } from '@playwright/test';
import axios from "axios";

const options = {
  method: 'POST',
  url: 'https://dev-zion.devastation.ru/api/data/reset/',
  headers: {Authorization: 'Test Aa123456!'}
};

function create(name, amount, alert) {
  test(name, async ({ page }) => {
    await axios.request(options);
    test.setTimeout(1200000);

    await page.goto('/invoices_tools', { waitUntil: 'networkidle' });
    await page.getByRole('link', { name: 'Invoice Tools' }).click();

    await page.getByRole('button', { name: 'Create' }).click();
    await page.getByRole('button', { name: 'All currencies' }).click();
    await page.getByRole('button', { name: 'USDT (TRC20)' }).click();
    await page.getByPlaceholder('123').first().fill(amount);
    await page.getByPlaceholder('123').nth(1).fill('1000');
    await page.getByRole('button', { name: 'Create invoice link' }).click();
    await expect(page.getByRole('alert')).toContainText(alert);
  });
}

create('createSuccessfully', '400', 'New invoice link was successfully created');
create('createError', '', 'Error');
