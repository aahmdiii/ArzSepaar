const { test, expect } = require('@playwright/test');
const API_SERVICE_RESET = require("../config");

function widgetCards(name, amount) {
  test(name, async ({ page }) => {
    // await API_SERVICE_RESET.post('');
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
  '4.016415',
)

widgetCards(
  'total',
  '4',
)

widgetCards(
  'received',
  '4.016415',

)

widgetCards(
  'expected',
  '240.9849',
)

function widgetCardLink() {
  test('widgetCardLink', async ({ page }) => {
    // await API_SERVICE_RESET.post('');
    test.setTimeout(1200000);

    await page.goto('/affiliate');

    await page.getByRole('link', { name: 'Affiliate program' }).click();
    await page.getByRole('button', { name: 'Dashboard' }).click();

    await page.locator('#referralLink');

    await page.locator('#referralLink').click();
    await expect(page.getByRole('alert')).toContainText('Link copied to clipboard',{ timeout: 50000 });
  });
}

widgetCardLink();
