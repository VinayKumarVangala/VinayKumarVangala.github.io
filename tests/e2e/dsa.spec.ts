import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const { platforms } = JSON.parse(readFileSync(join(process.cwd(), 'src', 'generated', 'dsa-stats.json'), 'utf-8'));

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => window.sessionStorage.setItem('vk-entrance-played', '1'));
  // Keep the test independent of Codeforces being reachable.
  await page.route('https://codeforces.com/api/**', (route) => route.abort());
  await page.goto('#/app/dsa');
});

test('shows a card per synced platform with a link to the profile', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'DSA' });
  for (const [key, name] of [['leetcode', 'LeetCode'], ['codeforces', 'Codeforces'], ['codechef', 'CodeChef']]) {
    const card = win.getByRole('region', { name });
    if (!platforms[key]) {
      await expect(card).toHaveCount(0);
      continue;
    }
    await expect(card).toBeVisible();
    await expect(card.getByRole('link', { name: new RegExp(`@${platforms[key].handle}`) })).toHaveAttribute('href', platforms[key].url);
  }
});

test('LeetCode shows solved counts by difficulty from the snapshot', async ({ page }) => {
  test.skip(!platforms.leetcode, 'No LeetCode snapshot');
  const card = page.getByRole('dialog', { name: 'DSA' }).getByRole('region', { name: 'LeetCode' });
  await expect(card.getByRole('list', { name: 'Solved by difficulty' }).getByRole('listitem')).toHaveCount(3);
  await expect(card).toContainText(`${platforms.leetcode.solved.total} / `);
});

test('falls back to the snapshot when the live Codeforces fetch fails', async ({ page }) => {
  test.skip(!platforms.codeforces, 'No Codeforces snapshot');
  const card = page.getByRole('dialog', { name: 'DSA' }).getByRole('region', { name: 'Codeforces' });
  await expect(card).toBeVisible();
  await expect(card.getByText('live', { exact: true })).toHaveCount(0);
});
