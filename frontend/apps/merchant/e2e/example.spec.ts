import { expect, test } from 'playwright/test';

function ContactUs (name: string, number: string, alertText: string, testName: string): void {
  test(testName, async ({ page }) => {
    await page.goto('/');
    await page.fill('input[placeholder="Your name"]', name);
    await page.fill('input[placeholder="Phone number"]', number);
    // await page.click('#send');
    await expect(page.locator('role=alert')).toContainText(alertText, { timeout: 50000 });
  });
}


ContactUs('max', '09123456789', 'Information was sent', 'successfulContact');
ContactUs('max', '', 'phone: This field may not be', 'failContact');
