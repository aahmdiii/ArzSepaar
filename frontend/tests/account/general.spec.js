import { test, expect } from '@playwright/test';
import API_SERVICE_RESET from "../config";

function name(accountName, password, text, id, type) {
  test(accountName, async ({ page }) => {
    await API_SERVICE_RESET.post('');
    test.setTimeout(1200000);

    await page.goto('/account');

    await page.getByRole('link', { name: 'Account', exact: true }).click();
    await page.waitForSelector(id);
    await page.getByRole('button', { name: 'General' }).click();
    await page.locator(id).click({ timeout: 50000 });
    await page.getByPlaceholder('First name').click();
    await page.getByPlaceholder('First name').fill('max');
    await page.getByPlaceholder('Last name').click();
    await page.getByPlaceholder('Last name').fill('max');
    await page.getByPlaceholder('Your current password').click();
    await page.getByPlaceholder('Your current password').fill(password);

    await page.getByRole('button', { name: 'Save' }).click();
    if(type === 'error') {
      await expect(page.getByText(text))
        .toContainText(text, { timeout: 50000 });
    }
    else {
      await expect(page.getByRole('alert')).toContainText(text, { timeout: 50000 });
    }
  });
}

function emailPhoneCompany(name, edit, textInput, fill, pass, text, id, type) {
  test(name, async ({ page }) => {
    await API_SERVICE_RESET.post('');
    test.setTimeout(1200000);

    await page.goto('/account', { waitUntil: 'networkidle' });

    await page.getByRole('link', { name: 'Account', exact: true }).click();
    await page.waitForSelector(id);
    await page.getByRole('button', { name: 'General' }).click();
    await page.locator(id).click({ timeout: 50000 });
    await page.getByPlaceholder(textInput).click();
    await page.getByPlaceholder(textInput).fill(fill);
    await page.getByPlaceholder('Your current password').fill(pass);

    await page.getByRole('button', { name: 'Save' }).click();
    await new Promise((r) => setTimeout(r, 5000));
    if(type === 'error') {
      await expect(page.getByText(text))
        .toContainText(text, { timeout: 50000 });
    }
    else {
      await expect(page.getByRole('alert')).toContainText(text, { timeout: 50000 });
    }
  });
}

name(
  'nameSuccessfully',
  'max',
  'Name changed successfully',
  '#nameButton',
);
name(
  'nameError',
  '1234',
  'This action needs your valid password to be performed. Invalid password.',
  '#nameButton',
  'error',
  );

emailPhoneCompany(
  'emailSuccessfully',
  '#email',
  'Email',
  'max@zion.ae',
  'max',
  'Email changed successfully',
  '#emailButton'
);

emailPhoneCompany(
  'emailError',
  '#email',
  'Email',
  'max@zion.ae',
  '1234',
  'This action needs your valid password to be performed. Invalid password.',
  '#emailButton',
  'error',
);

emailPhoneCompany(
  'phoneSuccessfully',
  '#phone',
  'Phone Number',
  '0915',
  'max',
  'Phone Number changed successfully',
  '#phoneButton'
);


emailPhoneCompany(
  'phoneError',
  '#phone',
  'Phone Number',
  '0915',
  '1234',
  'This action needs your valid password to be performed. Invalid password.',
  '#phoneButton',
  'error',
);

emailPhoneCompany(
  'companySuccessfully',
  '#company',
  'Company',
  'max',
  'max',
  'Company changed successfully',
  '#companyButton'
);

emailPhoneCompany(
  'companyError',
  '#company',
  'Company',
  'max',
  '123',
  'This action needs your valid password to be performed. Invalid password.',
  '#companyButton',
  'error',
);
