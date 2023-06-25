import { test, expect } from '@playwright/test';

function accountNewShop(name, password, text) {
  test(name, async ({ page }) => {
    test.setTimeout(1200000);

    await page.goto('/panel', { waitUntil: 'networkidle' });

    await page.getByRole('button', { name: 'Account', exact: true }).click();
    await page.getByRole('button', { name: 'Shops' }).click();
    await page.getByRole('button', { name: 'Add new shop' }).click();
    await page.getByPlaceholder('Shop name').click();
    await page.getByPlaceholder('Shop name').fill('test3');
    await page.getByPlaceholder('Your current password').click();
    await page.getByPlaceholder('Your current password').fill(password);
    await page.getByRole('button', { name: 'Create shop' }).click();
    await expect(page.getByRole('alert')).toContainText(text);
  });
}

accountNewShop('accountShopSuccessful', 'max', 'New shop added');
accountNewShop('accountShopError', '123', 'Error!');
