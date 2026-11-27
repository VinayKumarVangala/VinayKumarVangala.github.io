import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.sessionStorage.setItem('vk-entrance-played', '1');
    window.localStorage.setItem('vk-tour-dismissed', '1');
  });
  await page.goto('#/app/contact');
});

test('three channels with the full email on one line, and no phone number', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'Contact' });
  await expect(win.getByRole('heading', { name: /Say hello/ })).toBeVisible();
  const channels = win.getByRole('list', { name: 'Ways to reach me' }).getByRole('listitem');
  await expect(channels).toHaveCount(3);
  const email = win.locator('[aria-hidden="true"]', { hasText: 'vinaykumarvangala05@gmail.com' }).first();
  await expect(email).toBeVisible();
  const box = await email.boundingBox();
  expect(box!.height).toBeLessThan(24);
  await expect(win).not.toContainText('8121007035');
  await expect(win.getByText('No contact form', { exact: false })).toHaveCount(0);
});

test('composer builds a mailto link from the preset and message', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'Contact' });
  await win.getByRole('radio', { name: 'Collaboration' }).click();
  await win.getByRole('textbox').fill('Let us build something');
  const href = await win.getByRole('link', { name: 'Open in my email app' }).getAttribute('href');
  expect(href).toContain('mailto:vinaykumarvangala05@gmail.com?');
  expect(href).toContain('subject=Collaboration%3A');
  expect(href).toContain('body=Let%20us%20build%20something');
});

test('the contact card downloads as a .vcf without a phone number', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'Contact' });
  const [download] = await Promise.all([page.waitForEvent('download'), win.getByRole('button', { name: /Download contact card/ }).click()]);
  expect(download.suggestedFilename()).toBe('Vinay-Kumar-Vangala.vcf');
  const path = await download.path();
  const { readFileSync } = await import('node:fs');
  const text = readFileSync(path!, 'utf-8');
  expect(text).toContain('FN:Vinay Kumar Vangala');
  expect(text).not.toContain('TEL');
});

test('copy puts the email on the clipboard and says so inline', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Clipboard permissions are Chromium-only here');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const win = page.getByRole('dialog', { name: 'Contact' });
  await win.getByRole('button', { name: 'Copy Email' }).click();
  await expect(win.getByText('Copied').first()).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('vinaykumarvangala05@gmail.com');
});
