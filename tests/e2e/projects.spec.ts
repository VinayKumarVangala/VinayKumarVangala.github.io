import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const readmes = JSON.parse(readFileSync(join(process.cwd(), 'src', 'generated', 'project-details.json'), 'utf-8')).projects as Record<string, unknown>;
const gatekeeperSynced = 'GateKeeper' in readmes;

const PROJECTS = [
  'EZCart',
  'Scout.io',
  'SearchSmart',
  'Gatekeeper',
  'NirmanSetu',
  'Seized Vehicle Auction Management System',
  'NEST',
  'DEXILE',
  'Jeevan Setu',
  'setLedger',
  'GitScore',
  'Corpus Collection Engine',
  'Facial Attendance System',
];

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.sessionStorage.setItem('vk-entrance-played', '1');
    window.localStorage.setItem('vk-tour-dismissed', '1');
  });
  await page.goto('#/app/projects');
});

test('gallery lists every project without build or data-source copy', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'Projects' });
  const list = win.getByRole('list', { name: 'Projects' });
  await expect(list.getByRole('listitem')).toHaveCount(PROJECTS.length);
  for (const name of PROJECTS) await expect(list.getByText(name, { exact: true })).toBeVisible();
  for (const banned of ['curated', 'sync:github', 'Project Laboratory', '0 ★', 'View repository']) {
    await expect(win.getByText(banned, { exact: false })).toHaveCount(0);
  }
});

test('a project opens to its overview and stack by layer', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'Projects' });
  await win.getByRole('button', { name: /Gatekeeper/ }).click();
  const detail = win.getByRole('article', { name: 'Gatekeeper' });
  await expect(detail.getByText('Built an OpenEnv environment where an AI agent defends a simulated web service from brute-force, DDoS and multi-vector attacks.')).toBeVisible();
  await expect(detail.getByRole('tab')).toHaveText(gatekeeperSynced ? ['Overview', 'Stack by layer', 'Live', 'README'] : ['Overview', 'Stack by layer', 'Live']);
  await expect(detail.getByRole('link', { name: 'View repository' })).toHaveCount(gatekeeperSynced ? 1 : 0);
  await detail.getByRole('tab', { name: 'Stack by layer' }).click();
  const layers = detail.getByRole('list', { name: 'Stack by layer' });
  await expect(layers.getByText('Infra and DevOps')).toBeVisible();
  await expect(layers.getByText('Docker')).toBeVisible();
});

test('search and category filter narrow the gallery', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'Projects' });
  const list = win.getByRole('list', { name: 'Projects' });
  await win.getByRole('searchbox', { name: 'Search projects' }).fill('gcra');
  await expect(list.getByRole('listitem')).toHaveCount(1);
  await expect(list.getByText('EZCart')).toBeVisible();
  await win.getByRole('searchbox', { name: 'Search projects' }).fill('');
  await win.getByRole('radio', { name: 'Networking' }).click();
  await expect(list.getByRole('listitem')).toHaveCount(2);
  await expect(list.getByText('DEXILE')).toBeVisible();
});

test('a demo that refuses to be framed is offered only as a link', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'Projects' });
  await win.getByRole('button', { name: /EZCart/ }).click();
  const detail = win.getByRole('article', { name: 'EZCart' });
  await expect(detail.getByRole('link', { name: 'Open demo' })).toHaveAttribute('href', 'https://ezcart-7z0n.onrender.com');
  await expect(detail.getByRole('tab', { name: 'Live' })).toHaveCount(0);
});

test('the repository list leaves out only the hidden repositories', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'Projects' });
  const repositories = win.getByRole('region', { name: 'More repositories' });
  await expect(repositories.getByRole('link', { name: 'Ganesh-Bandobast-HCP' })).toBeVisible();
  await expect(repositories.getByRole('link', { name: 'Scout.io', exact: true })).toHaveCount(0);
});

test('narrow windows show the detail full width with a way back', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Narrow layout only');
  const win = page.getByRole('dialog', { name: 'Projects' });
  await win.getByRole('button', { name: /Jeevan Setu/ }).click();
  await expect(win.getByRole('article', { name: 'Jeevan Setu' })).toBeVisible();
  await win.getByRole('button', { name: 'Back to all projects' }).click();
  await expect(win.getByRole('list', { name: 'Projects' }).getByRole('listitem')).toHaveCount(PROJECTS.length);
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
