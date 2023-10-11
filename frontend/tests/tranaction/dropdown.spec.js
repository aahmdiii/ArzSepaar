import { test, expect } from '@playwright/test';
import API_SERVICE_RESET from '../config';

function dropDown(head, item, reference, expectedRows, testCell) {
  test(
    `DropDown test => ${head}: ${item}`,
    async ({ page }) => {
      await API_SERVICE_RESET.post('');

      await page.goto('/transactions', { waitUntil: 'networkidle' });

      await page.getByRole('link', { name: 'Transactions' }).click();
      await page.getByRole('button', { name: 'Payments' }).click();
      await page.getByRole('button', { name: 'Open filter' }).click();
      await page.getByRole('button', { name: head }).click();
      await page.getByRole('option', { name: item }).click();
      await page.getByRole('button', { name: 'Apply' }).click();
      await page.waitForSelector('tr:nth-child(1)');

      await expect(
        page.locator('tr'),
      ).toHaveCount(expectedRows, { timeout: 50000 });

      const firstRow = page.locator('tr:nth-child(1)');

      if (head === 'currencies' || head === 'status') {
        await expect(firstRow.locator(
          'td:nth-child(1)',
        )).toContainText(reference, { timeout: 40000 });

        await expect(firstRow.locator(
          `td:nth-child(${testCell})`,
        )).toContainText(item);
      } else {
        await expect(firstRow.locator(
          'td:nth-child(1)',
        )).toContainText(reference);
      }
    },
  );
}

dropDown('All Status', 'Completed', '91e606b1f8', 4, 5);
dropDown('All Currencies', 'USDT', '1e9ec37b14', 6, 3);
dropDown('Fixed Rate', 'true', '1e9ec37b14', 11, 3);
dropDown('Fee paid by user', 'true', '1e9ec37b14', 9, 3);
