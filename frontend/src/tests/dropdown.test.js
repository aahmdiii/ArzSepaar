/* eslint-disable */
import { firefox } from 'playwright';
import { test, expect } from '@playwright/test';

function DropDown(head, item, reference, expectedRows, testCell) {
  test(
    `DropDown test => ${head}: ${item}`,
    async ({ page }) => {
      const browser = await firefox.launch({
        headless: false,
      });
      const context = await browser.newContext();
      await page.goto('http://localhost:3000/panel', { waitUntil: 'networkidle' });

      await page.getByRole('button', { name: 'Transactions' }).click();
      await page.getByRole('button', { name: 'Open filter' }).click();
      await page.getByRole('button', { name: head }).click();
      await page.getByRole('button', { name: item }).click();
      await page.getByRole('button', { name: 'Apply' }).click();

      await expect(
        page.locator('tr')
      ).toHaveCount(expectedRows, { timeout: 40000 });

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

      await context.close();
      await browser.close();
    })
}

DropDown('Status', 'Completed', '76ffd18a07', 8, 5)
DropDown('Currencies', 'DASH', 'f39b332b08', 1, 3)
DropDown('Fixed rate', 'true', '4bde5686a1', 1, 3)
DropDown('Fee paid by user', 'true', '4bde5686a1', 1, 3)
