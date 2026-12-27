import { test, expect } from '@playwright/test';

const WORK = [
  { role: 'Software Engineer Intern, IT Systems and Automation', org: 'Hyderabad City Police, IT Cell' },
  { role: 'Infrastructure & Systems Engineering Intern', org: 'Medapati Technologies Pvt. Ltd.' },
  { role: 'Community and Open-Source Contributor', org: 'Swecha Telangana' },
  { role: 'AI and DevOps Tech Lead', org: 'VISWAM.ai' },
  { role: 'Trainee', org: 'SV Global Services Pvt. Ltd.' },
];

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => window.sessionStorage.setItem('vk-entrance-played', '1'));
  await page.goto('#/app/experience');
});

test('lists every role newest first, grouped by year, with bullets visible', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'Experience' });
  const roles = win.getByRole('article');
  await expect(roles).toHaveCount(5);
  await expect(roles.locator('h3')).toHaveText(WORK.map((w) => w.role));
  for (const { org } of WORK) await expect(win.getByText(org, { exact: true })).toBeVisible();
  await expect(win.getByRole('heading', { name: /^20\d\d$/ })).toHaveText(['2026', '2025', '2024']);
  await expect(win.getByText('Developed software solutions to automate field operations and digitize manual workflows.')).toBeVisible();
  await expect(win.getByText("Welcome to VK's Workspace")).toHaveCount(0);
});

test('every organisation shows its real logo', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'Experience' });
  const logos = win.getByRole('img');
  await expect(logos.first()).toBeVisible();
  for (const name of ['Hyderabad City Police, IT Cell', 'Medapati Technologies Pvt. Ltd.', 'Swecha Telangana', 'VISWAM.ai', 'SV Global Services Pvt. Ltd.']) {
    const logo = win.locator(`img[alt="${name}"]`);
    await expect(logo).toBeVisible();
    expect(await logo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  }
});

test('filters narrow the timeline and community roles have their own section', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'Experience' });
  await expect(win.getByRole('heading', { name: 'Leadership and community' })).toBeVisible();
  await win.getByRole('radio', { name: 'Work and training' }).click();
  await expect(win.getByRole('heading', { name: 'Leadership and community' })).toHaveCount(0);
  await win.getByRole('radio', { name: 'Community' }).click();
  await expect(win.getByRole('article')).toHaveCount(1);
  await expect(win.getByText('Vice President')).toBeVisible();
});
