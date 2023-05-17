import { test, expect } from '@playwright/test';

test('Shop Settings test', async ({ page }) => {
  await page.goto('/panel');
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await page.getByRole('button', { name: 'Shop settings' }).click();
  await expect(page.getByPlaceholder('eBay')).toBeVisible();
  await page.getByRole('button', { name: 'Edit' }).click();
  await expect(page.locator('div[class^=Modal_modal]')).toBeVisible();
});
