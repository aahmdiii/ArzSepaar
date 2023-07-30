import { test, expect } from '@playwright/test';
import axios from "axios";

const options = {
  method: 'POST',
  url: 'https://dev-zion.devastation.ru/api/data/reset/',
  headers: {Authorization: 'Test Aa123456!'}
};

function filterInvoiceTools(textSearch, text, value) {
  test(textSearch, async ({ page }) => {
    await axios.request(options);

    test.setTimeout(1200000);

    await page.goto('/invoices_tools', { waitUntil: 'networkidle' });

    await page.getByRole('link', { name: 'Invoice Tools' }).click();
    await page.getByRole('button', { name: 'Open filter' }).click();
    await page.getByPlaceholder(text).fill(value);
    await page.getByRole('button', { name: 'Apply' }).click();
    await page.getByRole('row');
    await expect(page.getByRole('row')).toHaveCount(2, { timeout: 50000 });
  });
}

filterInvoiceTools('reference', 'Reference', '91e606b1f8');
filterInvoiceTools('orderId', 'Order ID', 'E90b1b');
