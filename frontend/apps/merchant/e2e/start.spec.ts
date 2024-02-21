import { expect, test } from 'playwright/test';

function ContactUs (name: string, number: string, alertText: string, testName: string): void {
  test(testName, async ({ page }) => {
    await page.goto('http://127.0.0.1:4200/');
    await page.click('button[name="Start"]');
    await page.fill('input[placeholder="Your name"]', name);
    await page.fill('input[placeholder="Phone number"]', number);
    await page.click('button[name="send"]');
    await expect(page.locator('role=alert')).toContainText(alertText, { timeout: 50000 });
  });
}


ContactUs('max', '09123456789', 'Information was sent', 'successfulContact');
ContactUs('max', '', 'phone: This field may not be', 'failContact');
