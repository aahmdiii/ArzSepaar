/* eslint-disable */
import { test, expect } from '@playwright/test';
import axios from "axios";

const options = {
  method: 'POST',
  url: 'https://dev-zion.devastation.ru/api/data/reset/',
  headers: {Authorization: 'Test Aa123456!'}
};

function dropDown(head, item, reference, expectedRows, testCell) {
  test(
    `DropDown test => ${head}: ${item}`,
    async ({ page }) => {
      await axios.request(options);

      await page.goto('/transactions', { waitUntil: 'networkidle' });

      await page.getByRole('link', { name: 'Transactions' }).click();
      await page.getByRole('button', { name: 'Open filter' }).click();
      await page.getByRole('button', { name: head }).click();
      await page.getByRole('option', { name: item }).click();
      await page.getByRole('button', { name: 'Apply' }).click();
      await page.waitForSelector('tr:nth-child(1)');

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

dropDown('All Status', 'Completed', '91e606b1f8', 4, 5)
dropDown('All Currencies', 'USDT', '91e606b1f8', 5, 3)
dropDown('Fixed Rate', 'true', '91e606b1f8', 10, 3)
dropDown('Fee paid by user', 'true', '91e606b1f8', 8, 3)
