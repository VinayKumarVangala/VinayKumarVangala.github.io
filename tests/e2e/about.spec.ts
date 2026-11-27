import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.sessionStorage.setItem('vk-entrance-played', '1');
    window.localStorage.setItem('vk-tour-dismissed', '1');
  });
  await page.goto('#/app/about');
});

test('shows the objective verbatim, education and focus areas, and nothing invented', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'About' });
  await expect(win.getByText('Motivated student with a strong interest in applying my technical skills to real-world challenges.', { exact: false })).toBeVisible();
  await expect(win.getByRole('tab')).toHaveCount(3);
  await expect(win.getByText('Distributed systems')).toBeVisible();
  for (const removed of ['Engineering philosophy', 'Current learning', 'Community participation', 'Public Relations Head']) {
    await expect(win.getByText(removed)).toHaveCount(0);
  }
});

test('the education stepper is keyboard operable', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'About' });
  const btech = win.getByRole('tab', { name: /B\.Tech/ });
  await expect(btech).toHaveAttribute('aria-selected', 'true');
  await expect(win.getByRole('tabpanel')).toContainText('Sreenidhi Institute of Science and Technology');
  await btech.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(win.getByRole('tab', { name: /Diploma/ })).toHaveAttribute('aria-selected', 'true');
  await expect(win.getByRole('tabpanel')).toContainText('Government Institute of Electronics');
});
