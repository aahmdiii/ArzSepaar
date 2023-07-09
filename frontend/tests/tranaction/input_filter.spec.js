import { test, expect } from '@playwright/test';

function allTransaction() {
  test('allTransaction', async ({ page }) => {
    test.setTimeout(1200000);

    await page.goto('/transactions', { waitUntil: 'networkidle' });

    await page.getByRole('link', { name: 'Transactions' }).click();
    await expect(page.getByRole('row')).toHaveCount(11, { timeout: 50000 });
  });
}

function inputTextSearch(textSearch, text, value) {
  test(textSearch, async ({ page }) => {
    test.setTimeout(1200000);

    await page.goto('/transactions', { waitUntil: 'networkidle' });

    await page.getByRole('link', { name: 'Transaction' }).click();
    await page.getByRole('button', { name: 'Open filter' }).click();
    await page.getByPlaceholder(text).fill(value);
    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(page.getByRole('row')).toHaveCount(2, { timeout: 50000 });
  });
}

allTransaction();
inputTextSearch('PayinAddress', 'Payin address', '857977f3-d687-4402-aa6a-f17b906ec808');
inputTextSearch('PayinHash', 'Payin hash', 'fb920f32-b507-4742-8316-4737a725a211');
inputTextSearch('Reference', 'Reference', '3856f12345');
