import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.sessionStorage.setItem('vk-entrance-played', '1');
    window.localStorage.setItem('vk-tour-dismissed', '1');
  });
  await page.goto('#/app/contact');
});

test('five channels, including X and Medium, with the full email on one line, and no phone number', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'Contact' });
  await expect(win.getByRole('heading', { name: /Say hello/ })).toBeVisible();
  const channels = win.getByRole('list', { name: 'Ways to reach me' }).getByRole('listitem');
  await expect(channels).toHaveCount(5);
  await expect(win.getByRole('link', { name: 'Open X' })).toHaveAttribute('href', 'https://x.com/vinaykumarv_');
  await expect(win.getByRole('link', { name: 'Open Medium' })).toHaveAttribute('href', 'https://medium.com/@vinaykumarvangala05');
  const email = win.locator('[aria-hidden="true"]', { hasText: 'vinaykumarvangala05@gmail.com' }).first();
  await expect(email).toBeVisible();
  const box = await email.boundingBox();
  expect(box!.height).toBeLessThan(24);
  await expect(win).not.toContainText(/\+91|(^|[^\w])[6-9]\d{4}\s?\d{5}(?!\w)/);
  await expect(win.getByText('No contact form', { exact: false })).toHaveCount(0);
});

test('leave a note posts JSON to the note endpoint, shows Sending..., then confirms and clears', async ({ page }) => {
  let body: unknown;
  let release!: () => void;
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route('https://portfolio-discord.10avinaykumar.workers.dev/', async (route) => {
    body = route.request().postDataJSON();
    expect(route.request().headers()['content-type']).toBe('application/json');
    await held;
    await route.fulfill({ status: 200, body: 'ok' });
  });
  const form = page.getByRole('dialog', { name: 'Contact' }).getByRole('form', { name: 'Leave a note' });
  await form.getByLabel('Name').fill('Asha');
  await form.getByLabel('Message').fill('Liked the terminal.');
  await form.getByRole('button', { name: 'Send note' }).click();
  await expect(form.getByRole('button', { name: 'Sending...' })).toBeDisabled();
  release();
  await expect(form.getByText('Thanks, your note was sent.')).toBeVisible();
  expect(body).toEqual({ name: 'Asha', message: 'Liked the terminal.', botcheck: '' });
  await expect(form.getByLabel('Message')).toHaveValue('');
  await expect(form.getByLabel('Name')).toHaveValue('');
});

test('a failed note shows an inline error and keeps the text', async ({ page }) => {
  await page.route('https://portfolio-discord.10avinaykumar.workers.dev/', (route) => route.fulfill({ status: 500 }));
  const form = page.getByRole('dialog', { name: 'Contact' }).getByRole('form', { name: 'Leave a note' });
  await form.getByLabel('Message').fill('Hello');
  await form.getByRole('button', { name: 'Send note' }).click();
  await expect(form.getByRole('alert')).toContainText("The note didn't send");
  await expect(form.getByLabel('Message')).toHaveValue('Hello');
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
