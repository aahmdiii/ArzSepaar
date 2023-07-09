/* eslint-disable */
import { test, expect } from '@playwright/test';

function dropDown(head, item, reference, expectedRows, testCell) {
  test(
    `DropDown test => ${head}: ${item}`,
    async ({ page }) => {

      await page.goto('/transactions', { waitUntil: 'networkidle' });

      await page.getByRole('link', { name: 'Transactions' }).click();
      await page.getByRole('button', { name: 'Open filter' }).click();
      await page.getByRole('button', { name: head }).click();
      await page.getByRole('option', { name: item }).click();
      await page.getByRole('button', { name: 'Apply' }).click();
      await new Promise((r) => setTimeout(r, 10000));

      await expect(
        page.locator('tr')
      ).toHaveCount(expectedRows, { timeout: 50000 });

      const firstRow = page.locator('tr:nth-child(1)')

      if (head === 'currencies' || head === 'status') {
        await expect(firstRow.locator(
          'td:nth-child(1)')
        ).toContainText(reference, { timeout: 40000 });

        await expect(firstRow.locator(
          `td:nth-child(${testCell})`)
        ).toContainText(item);
      } else {
        await expect(firstRow.locator(
          'td:nth-child(1)')
        ).toContainText(reference);
      }
    })
}

dropDown('All Status', 'Completed', '9923079fc7', 11, 5)
dropDown('All Currencies', 'USDT', 'd3e6c80e1c', 11, 3)
dropDown('Fixed Rate', 'true', '390cd3b7ca', 11, 3)
dropDown('Fee paid by user', 'true', '390cd3b7ca', 11, 3)
