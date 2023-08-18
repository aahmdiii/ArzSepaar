import { test, expect } from '@playwright/test';
import API_SERVICE_RESET from "../config";

function newShop(name, password, text, type) {
  test(name, async ({ page }) => {
    await API_SERVICE_RESET.post('');

    test.setTimeout(1200000);

    await page.goto('/account', { waitUntil: 'networkidle' });

    await page.getByRole('link', { name: 'Account' }).click();
    await page.getByRole('button', { name: 'Shops' }).click();

    await page.getByRole('button', { name: 'Add new shop' }).click();
    await page.getByPlaceholder('Shop name').click();
    await page.getByPlaceholder('Shop name').fill('test');
    await page.getByPlaceholder('Your current password').click();
    await page.getByPlaceholder('Your current password').fill(password);
    await page.getByRole('button', { name: 'Create shop' }).click();
    if(type === 'error') {
      await expect(page.getByText(text))
        .toContainText(text, { timeout: 50000 });
    }
    else {
      await expect(page.getByRole('alert')).toContainText(text, { timeout: 50000 });
    }
  });
}

newShop('shopSuccessful', 'max', 'New shop added');
newShop('shopError', '123', 'Can\'t add new shop. Try again!', 'error');
newShop('shopErrorWithoutPass', '', 'Enter password', 'error');

function editShop(name, password, text, type) {
  test(name, async ({ page }) => {
    await API_SERVICE_RESET.post('');
    test.setTimeout(1200000);

    await page.goto('/account', { waitUntil: 'networkidle' });

    await page.getByRole('link', { name: 'Account' }).click();
    await page.getByRole('button', { name: 'Shops' }).click();

    await page.locator('#eBay').click({ timeout: 50000 });
    await page.getByPlaceholder('Your shop name').click();
    await page.getByPlaceholder('Your shop name').fill('max');
    await page.getByPlaceholder('Your current password').click();
    await page.getByPlaceholder('Your current password').fill(password);
    await page.getByRole('button', { name: 'Submit' }).click();
    if(type === 'error') {
      await expect(page.getByText(text))
        .toContainText(text, { timeout: 50000 });
    }
    else {
      await expect(page.getByRole('alert')).toContainText(text, { timeout: 50000 });
    }
  });
}

editShop('editSuccessful', 'max', 'Status changed successfully');
editShop('editError', '123', 'This action needs your valid password to be performed. Invalid password.', 'error');

function activeShop(name, password, text, type) {
  test(name, async ({ page }) => {
    await API_SERVICE_RESET.post('');
    test.setTimeout(1200000);

    await page.goto('/account', { waitUntil: 'networkidle' });

    await page.getByRole('link', { name: 'Account' }).click();
    await page.getByRole('button', { name: 'Shops' }).click();

    await page.locator('div').filter({ hasText: /^eBayEditDefaultActiveToggle$/ }).locator('label').click();

    await page.getByPlaceholder('Your current password').click();
    await page.getByPlaceholder('Your current password').fill(password);
    await page.getByRole('button', { name: 'Submit' }).click();
    if(type === 'error') {
      await expect(page.getByText(text))
        .toContainText(text, { timeout: 50000 });
    }
    else {
      await expect(page.getByRole('alert')).toContainText(text, { timeout: 50000 });
    }
  });
}

activeShop('activeSuccessful', 'max', 'Status changed successfully');
activeShop('activeError', '123', 'This action needs your valid password to be performed. Invalid password.', 'error');

function defaultShop() {
  test('default', async ({ page }) => {
    await API_SERVICE_RESET.post('');
    test.setTimeout(1200000);

    await page.goto('/account', { waitUntil: 'networkidle' });

    await page.getByRole('link', { name: 'Account' }).click();
    await page.getByRole('button', { name: 'Shops' }).click();

    await page.locator('div').filter({ hasText: /^eBayEditDefaultActiveToggle$/ });
    await expect(page.getByRole('button', { name: 'profile eBay Switch shop' })).toContainText('eBay');
  });
}

defaultShop()
