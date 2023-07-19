const { test, expect } = require('@playwright/test');
import axios from "axios";

const options = {
  method: 'POST',
  url: 'https://dev-zion.devastation.ru/api/data/reset/',
  headers: {Authorization: 'Test Aa123456!'}
};

function widgetCards(name, amount) {
  test(name, async ({ page }) => {
    await axios.request(options);
    test.setTimeout(1200000);

    await page.goto('/affiliate');

    await page.getByRole('link', { name: 'Affiliate program' }).click();
    await page.getByRole('button', { name: 'Dashboard' }).click();

    await page.locator(`#${name}`);

    await expect(page.locator(`#${name}`)).toContainText(amount,{ timeout: 50000 });
  });
}

widgetCards(
  'AvailableForWithdrawal',
  '4.01641596',
)

widgetCards(
  'total',
  '4.01641596',
)

widgetCards(
  'received',
  '4',

)

widgetCards(
  'expected',
  '240.9849573',
)

function widgetCardLink() {
  test('widgetCardLink', async ({ page }) => {
    await axios.request(options);
    test.setTimeout(1200000);

    await page.goto('/affiliate');

    await page.getByRole('link', { name: 'Affiliate program' }).click();
    await page.getByRole('button', { name: 'Dashboard' }).click();

    await page.locator('#referralLink');

    await page.locator('#referralLink').click();
    await expect(page.getByRole('alert')).toContainText('link copied to clipboard',{ timeout: 50000 });
  });
}

widgetCardLink();
