import { test, expect } from '@playwright/test';

function newShop(name, password, text) {
  test(name, async ({ page }) => {
    test.setTimeout(1200000);

    await page.goto('/account', { waitUntil: 'networkidle' });

    await page.getByRole('link', { name: 'Account' }).click();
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

newShop('shopSuccessful', 'max', 'New shop added');
newShop('shopError', '123', 'Couldn\'t create a new shop');

function editShop(name, password, text) {
  test(name, async ({ page }) => {
    test.setTimeout(1200000);

    await page.goto('/account', { waitUntil: 'networkidle' });

    await page.getByRole('link', { name: 'Account' }).click();
    await page.getByRole('button', { name: 'Shops' }).click();

    await page.locator('#max').click({ timeout: 50000 });
    await page.getByPlaceholder('Your shop name').click();
    await page.getByPlaceholder('Your shop name').fill('max');
    await page.getByPlaceholder('Your current password').click();
    await page.getByPlaceholder('Your current password').fill(password);
    await page.getByRole('button', { name: 'Submit' }).click();
    await expect(page.getByRole('alert')).toContainText(text);
  });
}

editShop('editSuccessful', 'max', 'Status changed successfully');
editShop('editError', '123', 'Error!');


function activeShop(name, password, text) {
  test(name, async ({ page }) => {
    test.setTimeout(1200000);

    await page.goto('/account', { waitUntil: 'networkidle' });

    await page.getByRole('link', { name: 'Account' }).click();
    await page.getByRole('button', { name: 'Shops' }).click();

    await page.locator('div').filter({ hasText: /^maxEditDefaultActiveToggle$/ }).locator('label').click();

    await page.getByPlaceholder('Your current password').click();
    await page.getByPlaceholder('Your current password').fill(password);
    await page.getByRole('button', { name: 'Submit' }).click();
    await expect(page.getByRole('alert')).toContainText(text);
  });
}

activeShop('activeSuccessful', 'max', 'Status changed successfully');
activeShop('activeError', '123', 'Error!');

function defaultShop() {
  test('default', async ({ page }) => {
    test.setTimeout(1200000);

    await page.goto('/account', { waitUntil: 'networkidle' });

    await page.getByRole('link', { name: 'Account' }).click();
    await page.getByRole('button', { name: 'Shops' }).click();

    await page.locator('div').filter({ hasText: /^maxEditDefaultActiveToggle$/ });
    await expect(page.getByRole('button', { name: 'profile max Switch shop' })).toContainText('max');
  });
}

defaultShop()
