import { test, expect } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const indexPath = join(process.cwd(), 'src', 'generated', 'blog', 'index.json');
const posts: Array<{ slug: string; title: string }> = existsSync(indexPath) ? JSON.parse(readFileSync(indexPath, 'utf-8')).posts : [];

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.sessionStorage.setItem('vk-entrance-played', '1');
    window.localStorage.setItem('vk-tour-dismissed', '1');
  });
});

test('with no posts the blog shows its designed empty state, never sample articles', async ({ page }) => {
  test.skip(posts.length > 0, 'Posts are published');
  await page.goto('#/app/blog');
  const win = page.getByRole('dialog', { name: 'Blog' });
  await expect(win.getByRole('heading', { name: 'First article is on its way' })).toBeVisible();
  await expect(win.getByRole('list', { name: 'Articles' })).toHaveCount(0);
});

test('a deep link opens the reader for that post', async ({ page }) => {
  test.skip(posts.length === 0, 'Needs a published post');
  await page.goto(`#/blog/${posts[0].slug}`);
  const win = page.getByRole('dialog', { name: 'Blog' });
  await expect(win.getByRole('heading', { level: 1, name: posts[0].title })).toBeVisible();
  await expect(win.getByRole('progressbar', { name: 'Reading progress' })).toBeAttached();
  await win.getByRole('button', { name: 'All articles' }).click();
  await expect(page).toHaveURL(/#\/app\/blog$/);
});

test('the terminal lists posts and rejects unknown slugs', async ({ page }) => {
  await page.goto('#/app/terminal');
  await page.getByLabel(/^Command input/).focus();
  await page.keyboard.type('blog');
  await page.keyboard.press('Enter');
  const log = page.getByRole('log', { name: 'Terminal output' });
  if (posts.length) await expect(log.getByText(posts[0].slug, { exact: false })).toBeVisible();
  else await expect(log.getByText('No articles published yet.')).toBeVisible();
  await page.keyboard.type('blog open nope');
  await page.keyboard.press('Enter');
  await expect(log.getByText('blog: nope: no such post', { exact: false })).toBeVisible();
});

test('the RSS feed is served', async ({ request }) => {
  const response = await request.get('rss.xml');
  expect(response.status()).toBe(200);
  expect(await response.text()).toContain('<rss version="2.0">');
});
