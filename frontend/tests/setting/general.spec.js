import { test, expect } from '@playwright/test';
import API_SERVICE_RESET from '../config';

function editShopName(name, pass, massage, fill, Placeholder, id, type) {
  test(name, async ({ page }) => {
    await API_SERVICE_RESET.post('');
    test.setTimeout(1200000);

    await page.goto('/setting');

    await page.getByRole('link', { name: 'setting' }).click();
    await page.getByRole('button', { name: 'General' }).click();
    await page.waitForSelector(id);

    await page.locator(id).click();
    await page.getByPlaceholder(Placeholder).click();
    await page.getByPlaceholder(Placeholder).fill(fill);
    await page.getByPlaceholder('Your current password').click();
    await page.getByPlaceholder('Your current password').fill(pass);
    await page.getByRole('button', { name: 'Submit' }).click();

    if (type === 'error') {
      await expect(page.getByText(massage))
        .toContainText(massage, { timeout: 50000 });
    } else {
      await expect(page.getByRole('alert')).toContainText(massage, { timeout: 50000 });
    }
  });
}

editShopName(
  'editShopSuccessfully',
  'max',
  'Status changed successfully',
  'shop',
  'Your shop name',
  '#shopNameEdit',
);

editShopName(
  'editShopError',
  '123',
  'This action needs your valid password to be performed. Invalid password.',
  'shop',
  'Your shop name',
  '#shopNameEdit',
  'error',
);

editShopName(
  'editCallbackSuccessfully',
  'max',
  'Callback URL changed successfully',
  'https://www.google.com/',
  'http://www.example.com',
  '#callbackEdit',
);

editShopName(
  'editCallbackError',
  '123',
  'This action needs your valid password to be performed. Invalid password.',
  'https://www.google.com/',
  'http://www.example.com',
  '#callbackEdit',
  'error',
);

editShopName(
  'emptyCallBAck',
  'max',
  'Webhook_url: This field may not be blank.',
  '',
  'http://www.example.com',
  '#callbackEdit',
  'error',
);

function apiKey() {
  test('apiKey', async ({ page }) => {
    await API_SERVICE_RESET.post('');
    test.setTimeout(1200000);

    await page.goto('/setting');

    await page.getByRole('link', { name: 'Setting' }).click();
    await page.getByRole('button', { name: 'General' }).click();

    await page.getByRole('button', { name: 'Create new key' }).click();
    await page.getByRole('button', { name: 'Yes' }).click({ timeout: 50000 });
    await page.waitForSelector('#apiKey');

    await expect(page.getByRole('alert')).toContainText('New API Key Created!', { timeout: 50000 });
    await new Promise((r) => setTimeout(r, 5000));
    await page.locator('#apiKey').click();

    await expect(page.getByRole('alert')).toContainText('API Key copied to clipboard', { timeout: 50000 });
  });
}

apiKey();
