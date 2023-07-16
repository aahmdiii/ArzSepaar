const { test, expect } = require('@playwright/test');

test('switchShop', async ({ page }) => {
  test.setTimeout(1200000);

  await page.goto('http://localhost:3000/');

  await page.locator('#switchShop').click();
  await page.locator('#max').click();
  await expect(page.locator('#max')).toContainText('Current shop',{ timeout: 50000 });
  await expect(page.locator('#switchShop')).toContainText('max',{ timeout: 50000 });
});
