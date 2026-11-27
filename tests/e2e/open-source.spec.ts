import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const generated = (file: string) => JSON.parse(readFileSync(join(process.cwd(), 'src', 'generated', file), 'utf-8'));
const external = generated('external-contributions.json').items as unknown[];
const weeks = generated('contributions.json').weeks as unknown[];

const PROJECT_NAMES = ['Facial Attendance System', 'Jeevan Setu', 'setLedger', 'Scout.io', 'Gatekeeper', 'Corpus Collection Engine'];

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.sessionStorage.setItem('vk-entrance-played', '1');
    window.localStorage.setItem('vk-tour-dismissed', '1');
  });
  await page.goto('#/app/open-source');
});

test('shows the GitHub identity and the Swecha community card', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'Open Source' });
  await expect(win.getByRole('link', { name: /@VinayKumarVangala/ })).toBeVisible();
  const community = win.getByRole('region', { name: 'Community' });
  await expect(community.getByText('Swecha Telangana')).toBeVisible();
  await expect(community.getByText('Contributing to modular backend service structures and secure API designs.')).toBeVisible();
});

test('never repeats the Projects app', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'Open Source' });
  for (const name of PROJECT_NAMES) await expect(win.getByText(name, { exact: true })).toHaveCount(0);
  for (const banned of ['Data is drawn from', 'public GitHub information', '0 star']) {
    await expect(win.getByText(banned, { exact: false })).toHaveCount(0);
  }
});

test('data sections appear only when the sync has data', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'Open Source' });
  await expect(win.getByRole('region', { name: 'Contributions to other repositories' })).toHaveCount(external.length ? 1 : 0);
  await expect(win.getByText('Contributions, last 12 months')).toHaveCount(weeks.length ? 1 : 0);
});
