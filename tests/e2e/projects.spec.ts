import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const readmes = JSON.parse(readFileSync(join(process.cwd(), 'src', 'generated', 'project-details.json'), 'utf-8')).projects as Record<string, unknown>;
const gatekeeperSynced = 'GateKeeper' in readmes;

const PROJECTS = [
  'Facial Attendance System',
  'Remote Desktop Controller and File Transfer',
  'Corpus Collection Engine',
  'Jeevan Setu',
  'setLedger',
  'Scout.io',
  'Gatekeeper',
];

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.sessionStorage.setItem('vk-entrance-played', '1');
    window.localStorage.setItem('vk-tour-dismissed', '1');
  });
  await page.goto('#/app/projects');
});

test('gallery lists the seven projects without build or data-source copy', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'Projects' });
  const list = win.getByRole('list', { name: 'Projects' });
  await expect(list.getByRole('listitem')).toHaveCount(7);
  for (const name of PROJECTS) await expect(list.getByText(name, { exact: true })).toBeVisible();
  for (const banned of ['curated', 'sync:github', 'Project Laboratory', '0 ★', 'View repository']) {
    await expect(win.getByText(banned, { exact: false })).toHaveCount(0);
  }
});

test('a project opens to its overview and stack by layer', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'Projects' });
  await win.getByRole('button', { name: /Gatekeeper/ }).click();
  const detail = win.getByRole('article', { name: 'Gatekeeper' });
  await expect(detail.getByText('Developed a simulated environment where an AI agent learns to defend web services against DDoS attacks.')).toBeVisible();
  await expect(detail.getByRole('tab')).toHaveText(gatekeeperSynced ? ['Overview', 'Stack by layer', 'README'] : ['Overview', 'Stack by layer']);
  await expect(detail.getByRole('link', { name: 'View repository' })).toHaveCount(gatekeeperSynced ? 1 : 0);
  await detail.getByRole('tab', { name: 'Stack by layer' }).click();
  const layers = detail.getByRole('list', { name: 'Stack by layer' });
  await expect(layers.getByText('Infra and DevOps')).toBeVisible();
  await expect(layers.getByText('Docker')).toBeVisible();
});

test('search and category filter narrow the gallery', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'Projects' });
  const list = win.getByRole('list', { name: 'Projects' });
  await win.getByRole('searchbox', { name: 'Search projects' }).fill('redis');
  await expect(list.getByRole('listitem')).toHaveCount(1);
  await expect(list.getByText('Scout.io')).toBeVisible();
  await win.getByRole('searchbox', { name: 'Search projects' }).fill('');
  await win.getByRole('radio', { name: 'Networking' }).click();
  await expect(list.getByRole('listitem')).toHaveCount(1);
  await expect(list.getByText('Remote Desktop Controller and File Transfer')).toBeVisible();
});

test('narrow windows show the detail full width with a way back', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Narrow layout only');
  const win = page.getByRole('dialog', { name: 'Projects' });
  await win.getByRole('button', { name: /Jeevan Setu/ }).click();
  await expect(win.getByRole('article', { name: 'Jeevan Setu' })).toBeVisible();
  await win.getByRole('button', { name: 'Back to all projects' }).click();
  await expect(win.getByRole('list', { name: 'Projects' }).getByRole('listitem')).toHaveCount(7);
});

test('the README tab shows the sanitized repository README', async ({ page }) => {
  test.skip(!gatekeeperSynced, 'Needs a synced README');
  const win = page.getByRole('dialog', { name: 'Projects' });
  await win.getByRole('button', { name: /Gatekeeper/ }).click();
  const detail = win.getByRole('article', { name: 'Gatekeeper' });
  await detail.getByRole('tab', { name: 'README' }).click();
  const panel = detail.getByRole('tabpanel');
  await expect(panel.locator('h1, h2').first()).toBeVisible();
  await expect(panel.locator('script')).toHaveCount(0);
});
