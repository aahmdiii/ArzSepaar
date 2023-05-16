import { chromium }  from 'playwright';
import { test, expect } from '@playwright/test';

function allTransaction(){
  test(allTransaction,async ({page}) => {
    test.setTimeout(1200000);

    const browser = await chromium.launch({
      headless: true
    });
    const context = await browser.newContext();
    await page.goto('http://localhost:3000/panel', { waitUntil: 'networkidle' });

    await page.getByRole('button', { name: 'Transactions' }).click();
    await expect(page.getByRole('row')).toHaveCount(8, { timeout: 50000 });

    await context.close();
    await browser.close();
  });
}

function inputTextSearch (textSearch,text, value) {
  test(textSearch,async ({page}) => {
    test.setTimeout(1200000);

    const browser = await chromium.launch({
      headless: true
    });
    const context = await browser.newContext();
    await page.goto('http://localhost:3000/panel', { waitUntil: 'networkidle' });

    await page.getByRole('button', { name: "Transaction" }).click();
    await page.getByRole('button', { name: 'Open filter' }).click();
    await page.getByPlaceholder(text).fill(value);
    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(page.getByRole('row')).toHaveCount(2, { timeout: 50000 });

    await context.close();
    await browser.close();
  });
}

inputTextSearch('PayinAddress' ,'Payin address','0x2079Cd5070Abe4Bd46D81A60B0cb3245Dd12bBd8');
inputTextSearch('PayinHash','Payin hash','0xacca0d67982eb36c0eb7c8742aae0f5c839b4b36479ee17ad0bdbdbe795bf48a');
inputTextSearch('Reference','Reference','c32d305b4b');
allTransaction();