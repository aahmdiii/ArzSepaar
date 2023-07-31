import { test, expect } from '@playwright/test';
import axios from "axios";

const options = {
  method: 'POST',
  url: 'https://dev-zion.devastation.ru/api/data/reset/',
  headers: {Authorization: 'Test Aa123456!'}
};

function newShop(name, password, text) {
  test(name, async ({ page }) => {
    await axios.request(options);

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
    await expect(page.getByRole('alert')).toContainText(text);
  });
}

newShop('shopSuccessful', 'max', 'New shop added');
newShop('shopError', '123', 'Couldn\'t create a new shop');

function editShop(name, password, text) {
  test(name, async ({ page }) => {
    await axios.request(options);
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
    await expect(page.getByRole('alert')).toContainText(text);
  });
}

editShop('editSuccessful', 'max', 'Status changed successfully');
editShop('editError', '123', 'This action needs your valid password to be performed. Invalid password.');

function activeShop(name, password, text) {
  test(name, async ({ page }) => {
    await axios.request(options);
    test.setTimeout(1200000);

    await page.goto('/account', { waitUntil: 'networkidle' });

    await page.getByRole('link', { name: 'Account' }).click();
    await page.getByRole('button', { name: 'Shops' }).click();

    await page.locator('div').filter({ hasText: /^eBayEditDefaultActiveToggle$/ }).locator('label').click();

    await page.getByPlaceholder('Your current password').click();
    await page.getByPlaceholder('Your current password').fill(password);
    await page.getByRole('button', { name: 'Submit' }).click();
    await expect(page.getByRole('alert')).toContainText(text);
  });
}

activeShop('activeSuccessful', 'max', 'Status changed successfully');
activeShop('activeError', '123', 'This action needs your valid password to be performed. Invalid password.');

function defaultShop() {
  test('default', async ({ page }) => {
    await axios.request(options);
    test.setTimeout(1200000);

    await page.goto('/account', { waitUntil: 'networkidle' });

    await page.getByRole('link', { name: 'Account' }).click();
    await page.getByRole('button', { name: 'Shops' }).click();

    await page.locator('div').filter({ hasText: /^eBayEditDefaultActiveToggle$/ });
    await expect(page.getByRole('button', { name: 'profile eBay Switch shop' })).toContainText('eBay');
  });
}

defaultShop()
