import { test, expect } from '@playwright/test';
import axios from "axios";

const options = {
  method: 'POST',
  url: 'https://dev-zion.devastation.ru/api/data/reset/',
  headers: {Authorization: 'Test Aa123456!'}
};
function allTransaction() {
  test('allTransaction', async ({ page }) => {
    await axios.request(options);
    test.setTimeout(1200000);

    await page.goto('/transactions', { waitUntil: 'networkidle' });

    await page.getByRole('link', { name: 'Transactions' }).click();
    await page.getByRole('row');
    await expect(page.getByRole('row')).toHaveCount(10, { timeout: 50000 });
  });
}

function inputTextSearch(textSearch, text, value) {
  test(textSearch, async ({ page }) => {
    await axios.request(options);
    test.setTimeout(1200000);

    await page.goto('/transactions', { waitUntil: 'networkidle' });

    await page.getByRole('link', { name: 'Transaction' }).click();
    await page.getByRole('button', { name: 'Open filter' }).click();
    await page.getByPlaceholder(text).fill(value);
    await page.getByRole('button', { name: 'Apply' }).click();
    await page.getByRole('row');
    await expect(page.getByRole('row')).toHaveCount(2, { timeout: 50000 });
  });
}

allTransaction();
inputTextSearch('PayinAddress', 'Payin address', 'TWZUxykgFcXuh3SGuTwzDbbiffFQeA5wGQ');
inputTextSearch('PayinHash', 'Payin hash', '489eb5f2c2d0e0cef613f90203ecb313aa7534505e59bc509ba72b388bef6257');
inputTextSearch('Reference', 'Reference', '91e606b1f8');
