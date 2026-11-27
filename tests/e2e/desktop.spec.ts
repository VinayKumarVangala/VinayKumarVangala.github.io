import { test, expect } from '@playwright/test';

const DOCK_APPS = ['About', 'Experience', 'Projects', 'Open Source', 'DSA Lab', 'Stack', 'Blog', 'Terminal', 'Resume', 'Contact', 'Settings'];

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('desktop shows the owner name over the wallpaper', async ({ page }) => {
  await expect(page.locator('h1')).toContainText('Vinay Kumar Vangala');
  await expect(page.locator('img[src$="media/wallpaper.jpg"]')).toHaveCount(1);
});

test('defaults to the Obsidian theme', async ({ page }) => {
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'obsidian');
});

test('top panel has launcher, clock, show desktop, theme, GitHub and settings', async ({ page }) => {
  await expect(page.getByLabel('Open application launcher')).toBeVisible();
  await expect(page.getByLabel('Show desktop (Super+D)')).toBeVisible();
  await expect(page.getByLabel('GitHub profile')).toBeVisible();
  await expect(page.getByLabel('Open settings')).toBeVisible();
  await expect(page.locator('header time')).toHaveText(/\d{1,2}:\d{2}/);
});

test('phones get a bottom navigation instead of the dock', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Phone layout only');
  const nav = page.getByRole('navigation', { name: 'Apps' });
  await expect(page.getByRole('toolbar', { name: 'Dock' })).toHaveCount(0);
  await nav.getByRole('button', { name: 'Projects' }).click();
  await expect(page.getByRole('dialog', { name: 'Projects' })).toBeVisible();
  await expect(nav.getByRole('button', { name: 'Projects' })).toHaveAttribute('aria-current', 'page');
  await nav.getByRole('button', { name: 'All apps' }).click();
  await expect(page.getByPlaceholder('Search applications...')).toBeVisible();
});

test('dock lists the enabled apps and no removed ones', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Phones use the bottom navigation');
  const dock = page.getByRole('toolbar', { name: 'Dock' });
  for (const title of DOCK_APPS) {
    await expect(dock.getByRole('button', { name: title, exact: true })).toBeVisible();
  }
  for (const removed of ['Home', 'Knowledge Base', 'Engineering Lab']) {
    await expect(dock.getByRole('button', { name: removed, exact: true })).toHaveCount(0);
  }
});

test('launcher opens, filters by alias, and opens the app on Enter', async ({ page }) => {
  await page.getByLabel('Open application launcher').click();
  const search = page.getByPlaceholder('Search applications...');
  await expect(search).toBeVisible();
  await search.fill('cv');
  await expect(page.getByRole('option', { name: /Resume/ })).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(search).toHaveCount(0);
  await expect(page.getByRole('dialog', { name: 'Resume' })).toBeVisible();
});

test('theme switch changes data-theme and the panel icon label', async ({ page }) => {
  await page.getByLabel(/^Theme: Obsidian/).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'mist');
  await expect(page.getByLabel(/^Theme: Mist/)).toBeVisible();
});

test('show desktop minimizes open windows', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Desktop-only control layout');
  await page.goto('#/app/about');
  await expect(page.getByRole('dialog', { name: 'About' })).toBeVisible();
  await page.getByLabel('Show desktop (Super+D)').click();
  await expect(page.getByRole('dialog', { name: 'About' })).toBeHidden();
});

test('windows open inside the workspace, clear of the top panel', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Mobile windows fill the workspace');
  await page.goto('#/app/about');
  const box = await page.getByRole('dialog', { name: 'About' }).boundingBox();
  const viewport = page.viewportSize()!;
  expect(box).not.toBeNull();
  expect(box!.y).toBeGreaterThanOrEqual(48 + 16);
  expect(box!.x).toBeGreaterThanOrEqual(16);
  expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width - 16);
  expect(box!.width).toBeLessThan(viewport.width * 0.8);
});
