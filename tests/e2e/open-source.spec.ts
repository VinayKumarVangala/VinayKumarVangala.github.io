import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const generated = (file: string) => JSON.parse(readFileSync(join(process.cwd(), 'src', 'generated', file), 'utf-8'));
interface RepoEntry {
  repo: string;
  commits: number;
  isPrivate: boolean;
}
const external = generated('external-contributions.json').repos as RepoEntry[];
const weeks = generated('contributions.json').weeks as unknown[];

const PROJECT_NAMES = ['Facial Attendance System', 'EZCart', 'SearchSmart', 'NirmanSetu', 'DEXILE', 'Jeevan Setu', 'setLedger', 'Scout.io', 'Gatekeeper', 'Corpus Collection Engine'];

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
  // A contribution to someone else's copy (VForge-Tech/Scout.io) may share a project's name; a project card may not.
  for (const name of PROJECT_NAMES) await expect(win.getByRole('heading', { name, exact: true })).toHaveCount(0);
  for (const banned of ['Data is drawn from', 'public GitHub information', '0 star']) {
    await expect(win.getByText(banned, { exact: false })).toHaveCount(0);
  }
});

test('data sections appear only when the sync has data', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'Open Source' });
  await expect(win.getByRole('region', { name: 'Contributions to other repositories' })).toHaveCount(external.length ? 1 : 0);
  await expect(win.getByText('Contributions, last 12 months')).toHaveCount(weeks.length ? 1 : 0);
});

test('lists each repository contributed to, with counts, and no monthly commit chart', async ({ page }) => {
  test.skip(!external.length, 'no contribution data synced');
  const win = page.getByRole('dialog', { name: 'Open Source' });
  const panel = win.getByRole('region', { name: 'Contributions to other repositories' });
  for (const entry of external) {
    const card = panel.getByRole('listitem', { name: entry.repo, exact: true });
    await expect(card.getByRole('heading', { name: entry.repo, exact: true })).toHaveCount(1);
    if (entry.commits) await expect(card.getByText(`${entry.commits} commit${entry.commits === 1 ? '' : 's'}`, { exact: true })).toHaveCount(1);
    if (!entry.isPrivate) await expect(card.getByRole('link', { name: entry.repo })).toHaveAttribute('href', `https://github.com/${entry.repo}`);
  }
  await expect(win.getByText('Commits per month')).toHaveCount(0);
});

test('the contributions list scrolls inside its panel on desktop', async ({ page }) => {
  test.skip(external.length < 3, 'too few repositories to overflow');
  const list = page.getByRole('dialog', { name: 'Open Source' }).getByRole('list', { name: 'Repositories' });
  await expect(list).toBeVisible();
  const { scrollHeight, clientHeight, overflowY } = await list.evaluate((el) => ({
    scrollHeight: el.scrollHeight,
    clientHeight: el.clientHeight,
    overflowY: getComputedStyle(el).overflowY,
  }));
  expect(overflowY).toBe('auto');
  expect(clientHeight).toBeLessThanOrEqual(560);
  expect(scrollHeight).toBeGreaterThan(clientHeight);
});
