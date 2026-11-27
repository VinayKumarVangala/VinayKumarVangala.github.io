import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.sessionStorage.setItem('vk-entrance-played', '1');
    window.localStorage.setItem('vk-tour-dismissed', '1');
  });
  await page.goto('#/app/resume');
});

test('download is a real link to the renamed PDF, and no file path is shown', async ({ page, request }) => {
  const win = page.getByRole('dialog', { name: 'Resume' });
  const download = win.getByRole('link', { name: 'Download' }).first();
  await expect(download).toHaveAttribute('download', 'Vinay-Kumar-Vangala-Resume.pdf');
  const href = await download.getAttribute('href');
  // The ?v= content hash makes a replaced resume bypass browser caches.
  expect(href).toMatch(/resume\/Vinay-Kumar-Vangala-Resume\.pdf\?v=[0-9a-f]{10}$/);
  const response = await request.get(href!);
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('pdf');
  await expect(win.getByText('Stored at', { exact: false })).toHaveCount(0);
  await expect(win.getByText('/media/', { exact: false })).toHaveCount(0);
});

test('at a glance summarises real data and links into other apps', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'Resume' });
  const glance = win.getByRole('complementary', { name: 'At a glance' });
  await expect(glance.getByText('18 certifications')).toBeVisible();
  await expect(glance.getByText('Programming Languages')).toBeVisible();
  await glance.getByRole('button', { name: 'Experience timeline' }).click();
  await expect(page.getByRole('dialog', { name: 'Experience' })).toBeVisible();
});

test('without a PDF viewer the first-page preview is shown instead of a blank frame', async ({ page }) => {
  const viewer = await page.evaluate(() => navigator.pdfViewerEnabled);
  const win = page.getByRole('dialog', { name: 'Resume' });
  if (viewer) await expect(win.locator('iframe[title^="Resume"]')).toHaveAttribute('src', /Resume\.pdf\?v=[0-9a-f]{10}#zoom=/);
  else await expect(win.getByRole('img', { name: 'First page of the resume' })).toBeVisible();
});
