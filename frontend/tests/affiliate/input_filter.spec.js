import { test, expect } from '@playwright/test';
import axios from "axios";

const options = {
  method: 'POST',
  url: 'https://dev-zion.devastation.ru/api/data/reset/',
  headers: {Authorization: 'Test Aa123456!'}
};

function filterAffiliate(textSearch, text, value) {
  test(textSearch, async ({ page }) => {
    await axios.request(options);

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

filterAffiliate('ID', 'ID', '4a2316e36c');
filterAffiliate('email', 'Email', 'Pavel@Zion.Ae');
filterAffiliate('emailAffiliate', 'Email', 'Pavel@Zion.Ae');
filterAffiliate('level');