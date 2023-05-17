import { test, expect } from '@playwright/test';

function name(accountName, password, text) {
  test(accountName, async ({ page }) => {
    test.setTimeout(1200000);

    await page.goto('/panel', { waitUntil: 'networkidle' });

    await page.getByRole('button', { name: 'Account', exact: true }).click();
    await new Promise((r) => setTimeout(r, 10000));
    await page.locator('#name').getByRole('button', { name: 'Edit' }).click({ timeout: 50000 });
    await page.getByPlaceholder('First name').click();
    await page.getByPlaceholder('First name').fill('max');
    await page.getByPlaceholder('Last name').click();
    await page.getByPlaceholder('Last name').fill('max');
    await page.getByPlaceholder('Your current password').click();
    await page.getByPlaceholder('Your current password').fill(password);

    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByRole('alert')).toContainText(text, { timeout: 50000 });
  });
}

function emailPhone(name, edit, textInput, fill, pass, text) {
  test(name, async ({ page }) => {
    await page.goto('http://localhost:3000/panel', { waitUntil: 'networkidle' });

    await page.getByRole('button', { name: 'Account', exact: true }).click();
    await new Promise((r) => setTimeout(r, 10000));
    await page.locator(edit).getByRole('button', { name: 'Edit' }).click({ timeout: 50000 });
    await page.getByPlaceholder(textInput).click();
    await page.getByPlaceholder(textInput).fill(fill);
    await page.getByPlaceholder('Your current password').fill(pass);

    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByRole('alert')).toContainText(text, { timeout: 50000 });
  });
}

name('accountNameSuccessfully', 'max', 'Name changed successfully');
name('accountNameError', '123', 'Error!');
emailPhone('emailSuccessfully', '#email', 'Email', 'max@zion.ae', 'max', 'Email changed successfully');
emailPhone('emailError', '#email', 'Email', 'max@zion.ae', '123', 'Error!');
emailPhone('phoneSuccessfully', '#phone', 'Phone Number', '0915', 'max', 'Phone Number changed successfully');
emailPhone('phoneError', '#phone', 'Phone Number', '0915', '123', 'Error!');
