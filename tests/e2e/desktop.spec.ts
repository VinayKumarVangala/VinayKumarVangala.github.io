import { test, expect } from '@playwright/test';

test('Desktop loads and shows identity', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('Vinay Kumar Vangala');
  await expect(
    page.locator('text=Backend Engineering · Systems')
  ).toBeVisible();
  await expect(page.locator('text=Building systems')).toBeVisible();
});

test('Top panel has launcher, clock, theme, GitHub, settings', async ({
  page,
}) => {
  await page.goto('/');
  await expect(
    page.locator('[aria-label="Open application launcher"]')
  ).toBeVisible();
  await expect(page.locator('[aria-label="GitHub profile"]')).toBeVisible();
  await expect(page.locator('[title="Settings"]').first()).toBeVisible();
  // Clock shows local date/time
  await expect(page.locator('text=/\\d{1,2}:\\d{2}/')).toBeVisible();
});

test('Dock has app icons', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('button[aria-label="Home"]')).toBeVisible();
  await expect(page.locator('button[aria-label="About"]')).toBeVisible();
  await expect(page.locator('button[aria-label="Settings"]').last()).toBeVisible();
});

test('Launcher opens via click and search works', async ({ page }) => {
  await page.goto('/');
  await page
    .locator('[aria-label="Open application launcher"]')
    .click();
  await expect(
    page.locator('input[placeholder="Search applications..."]')
  ).toBeVisible();
  await page
    .locator('input[placeholder="Search applications..."]')
    .fill('projects');
  // Launcher result for Projects
  await expect(page.locator('div.font-medium:has-text("Projects")')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(
    page.locator('input[placeholder="Search applications..."]')
  ).not.toBeVisible();
});

test('Theme switch toggles without error', async ({ page }) => {
  await page.goto('/');
  await page.locator('[aria-label="Switch theme"]').click();
  await expect(page.locator('[aria-label="Switch theme"]')).toBeVisible();
});

test('All dock buttons are visible', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('button[aria-label="Home"]')).toBeVisible();
  await expect(page.locator('button[aria-label="About"]')).toBeVisible();
  await expect(page.locator('button[aria-label="Experience"]')).toBeVisible();
  await expect(page.locator('button[aria-label="Projects"]')).toBeVisible();
  await expect(page.locator('button[aria-label="DSA Lab"]')).toBeVisible();
  await expect(page.locator('button[aria-label="Stack"]')).toBeVisible();
  await expect(page.locator('button[aria-label="Open Source"]')).toBeVisible();
  await expect(page.locator('button[aria-label="Terminal"]')).toBeVisible();
  await expect(page.locator('button[aria-label="Resume"]')).toBeVisible();
  await expect(page.locator('button[aria-label="Contact"]')).toBeVisible();
  await expect(page.locator('button[aria-label="Settings"]').last()).toBeVisible();
});