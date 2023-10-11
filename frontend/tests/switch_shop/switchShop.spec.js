import { test, expect } from '@playwright/test';
import API_SERVICE_RESET from '../config';

test('switchShop', async ({ page }) => {
  await API_SERVICE_RESET.post('');
  test.setTimeout(1200000);

  await page.goto('http://localhost:3000/');

  await page.locator('#switchShop').click();
  await page.locator('#Netflix').click();
  await expect(page.locator('#Netflix')).toContainText('Current shop', { timeout: 50000 });
  await expect(page.locator('#switchShop')).toContainText('Netflix', { timeout: 50000 });
});
