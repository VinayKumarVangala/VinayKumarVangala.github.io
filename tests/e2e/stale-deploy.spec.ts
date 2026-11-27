import { test, expect } from '@playwright/test';

/**
 * Simulates a page from a previous deploy: the app's code file is gone (404). The page reloads
 * once, and if the file is still missing the window explains itself while the desktop stays up.
 */
test('a missing app code file is contained to its window after one reload', async ({ page }) => {
  await page.addInitScript(() => {
    window.sessionStorage.setItem('vk-entrance-played', '1');
    window.localStorage.setItem('vk-tour-dismissed', '1');
  });
  await page.route(/\/assets\/ResumeApp-[^/]+\.js$/, (route) => route.fulfill({ status: 404, body: '' }));
  let loads = 0;
  page.on('load', () => loads++);

  await page.goto('#/app/resume');
  const win = page.getByRole('dialog', { name: 'Resume' });
  await expect(win.getByRole('alert')).toContainText("This app didn't load.");
  await expect(win.getByRole('button', { name: 'Reload' })).toBeVisible();
  await expect(page.getByRole('main', { name: 'Desktop' })).toBeVisible();
  expect(loads).toBe(2);
});
