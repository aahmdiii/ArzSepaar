import { test, expect } from '@playwright/test';

function filterInvoiceTools(textSearch, text, value) {
  test(textSearch, async ({ page }) => {
    test.setTimeout(1200000);

    await page.goto('/invoices_tools', { waitUntil: 'networkidle' });

    await page.getByRole('link', { name: 'Invoice Tools' }).click();
    await page.getByRole('button', { name: 'Open filter' }).click();
    await page.getByPlaceholder(text).fill(value);
    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(page.getByRole('row')).toHaveCount(2, { timeout: 50000 });
  });
}

filterInvoiceTools('reference', 'Reference', '201103f139');
filterInvoiceTools('orderId', 'Order ID', '900');
