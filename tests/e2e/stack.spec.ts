import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.sessionStorage.setItem('vk-entrance-played', '1');
    window.localStorage.setItem('vk-tour-dismissed', '1');
  });
  await page.goto('#/app/stack');
});

test('skills grid shows the nine resume categories without ratings', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'Stack' });
  for (const label of ['Programming Languages', 'Backend & APIs', 'AI/ML', 'Other Tools']) {
    await expect(win.getByRole('heading', { name: label })).toBeVisible();
  }
  await expect(win.getByRole('heading', { level: 3 })).toHaveCount(9);
  await expect(win.getByText('%')).toHaveCount(0);
});

test('a skill opens the map with its projects highlighted', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'Stack' });
  await win.getByRole('button', { name: /^Flask, used in 2 projects/ }).click();
  const map = win.getByRole('group', { name: 'Technologies linked to the projects that use them' });
  await expect(map).toBeVisible();
  await expect(win.getByText('Flask: used in Facial Attendance System, setLedger')).toBeVisible();
  await map.getByRole('button', { name: /^Jeevan Setu, \d+ technologies/ }).click();
  await expect(win.getByText(/^Jeevan Setu: Node\.js, FastAPI, PostgreSQL/)).toBeVisible();
});

test('credentials: eighteen verification links, SQL under Cloud & DevOps, issuer logo filter', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'Stack' });
  await win.getByRole('tab', { name: /Credentials/ }).click();
  await expect(win.getByRole('listitem')).toHaveCount(18);
  await expect(win.getByRole('link', { name: /AWS Cloud Quest: Cloud Practitioner/ })).toHaveAttribute('href', /credly\.com/);
  await expect(win.getByRole('list', { name: 'Cloud & DevOps' })).toContainText('Understanding Basics of SQL');
  await expect(win.getByRole('heading', { name: 'Cybersecurity', exact: true })).toBeVisible();
  await expect(win.getByText('Databases & Cybersecurity')).toHaveCount(0);
  await win.getByRole('button', { name: 'Google Cloud, 6 credentials' }).click();
  await expect(win.getByRole('listitem')).toHaveCount(6);
  await expect(win.getByRole('link')).toHaveCount(6);
  await win.getByRole('button', { name: 'All', exact: true }).click();
  await expect(win.getByRole('listitem')).toHaveCount(18);
});
