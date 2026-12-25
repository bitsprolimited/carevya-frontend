import { test, expect } from '@playwright/test';

test('waitlist page opens the Join the Waitlist form with its fields', async ({ page }) => {
  await page.goto('https://carevya-frontend.vercel.app/waitlist');

  // Open the pop-up (read-only: we never submit)
  await page.getByText('Join Waitlist', { exact: true }).first().click();

  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Join the Waitlist' })).toBeVisible();

  // The form fields are on screen
  await expect(page.getByPlaceholder('Full Name')).toBeVisible();
  await expect(page.getByPlaceholder('Phone Number')).toBeVisible();
  await expect(page.getByPlaceholder('Email Address')).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'State' })).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'LGA' })).toBeVisible();
});