import { test, expect } from '@playwright/test';
import API_SERVICE_RESET from "../config";

function filterAffiliate(textSearch, text, value) {
  test(textSearch, async ({ page }) => {
    await API_SERVICE_RESET.post('');

    test.setTimeout(1200000);

    await page.goto('/affiliate', { waitUntil: 'networkidle' });

    await page.getByRole('link', { name: 'Affiliate Program' }).click();
    if (textSearch === 'level') {
      await page.getByRole('button', { name: 'Referrals' }).click();
      await page.getByRole('button', { name: 'Open filter' }).click();
      await page.getByRole('button', { name: 'Level' }).click();
      await page.getByRole('option', { name: 'Level 2' }).click();
    }
    else {
      if(textSearch === 'EmailAffiliate') {
        await page.getByRole('button', { name: 'Referrals' }).click();
      }
      await page.getByRole('button', { name: 'Open filter' }).click();
      await page.getByPlaceholder(text).fill(value);
    }
    await page.getByRole('button', { name: 'Apply' }).click();
    await page.getByRole('row');
    await expect(page.getByRole('row')).toHaveCount(2, { timeout: 50000 });
  });
}

filterAffiliate('reference', 'Reference', '4a2316e36c');
filterAffiliate('email', 'Email', 'Pavel@Zion.Ae');
filterAffiliate('emailAffiliate', 'Email', 'Pavel@Zion.Ae');
filterAffiliate('level');