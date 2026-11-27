import { test, expect, type Page, type Route } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * The admin talks only to api.github.com. These tests answer those requests from the working
 * tree and record the commits the page would have made, so nothing reaches GitHub.
 */
interface Commit {
  method: string;
  path: string;
  message: string;
  text?: string;
}

const REPO = '/repos/VinayKumarVangala/VinayKumarVangala.github.io';
const b64 = (text: string) => Buffer.from(text, 'utf-8').toString('base64');

const fakeGitHub = async (page: Page, { canPush = true } = {}) => {
  const commits: Commit[] = [];
  const json = (route: Route, body: unknown, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });

  await page.route('https://api.github.com/**', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = decodeURIComponent(url.pathname);
    if (path === REPO) return json(route, { permissions: { push: canPush } });
    if (path.startsWith(`${REPO}/branches/`)) return json(route, { name: 'v2' });
    if (path === '/user') return json(route, { login: 'VinayKumarVangala' });
    if (!path.startsWith(`${REPO}/contents/`)) return json(route, { message: 'Not Found' }, 404);

    const filePath = path.slice(`${REPO}/contents/`.length);
    if (request.method() === 'GET') {
      if (filePath === 'content/blog') return json(route, [{ name: 'existing-post.md', path: 'content/blog/existing-post.md', sha: 'p1', type: 'file', download_url: null }]);
      if (filePath === 'content/blog/existing-post.md')
        return json(route, { sha: 'p1', content: b64('---\ntitle: "Existing post"\ndate: 2026-10-01\nsummary: "S"\ntags: [linux]\n---\n\n## Heading\n\nBody text.\n') });
      if (filePath === 'public/media/orgs') return json(route, []);
      return json(route, { sha: `sha-${filePath}`, content: b64(readFileSync(join(process.cwd(), filePath), 'utf-8')) });
    }
    const body = request.postDataJSON() as { message: string; content?: string };
    commits.push({ method: request.method(), path: filePath, message: body.message, text: body.content ? Buffer.from(body.content, 'base64').toString('utf-8') : undefined });
    return json(route, { content: { sha: 'new-sha' }, commit: { html_url: 'https://github.com/VinayKumarVangala/VinayKumarVangala.github.io/commit/abc' } });
  });
  return commits;
};

const signIn = async (page: Page) => {
  await page.goto('admin/');
  await page.getByLabel('Fine-grained personal access token').fill('github_pat_test');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('navigation', { name: 'Content sections' })).toBeVisible();
};

test('the admin page is not indexed', async ({ page }) => {
  await page.goto('admin/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  await expect(page.getByRole('heading', { name: 'Workspace admin' })).toBeVisible();
});

test('a token without write access is refused', async ({ page }) => {
  await fakeGitHub(page, { canPush: false });
  await page.goto('admin/');
  await page.getByLabel('Fine-grained personal access token').fill('github_pat_readonly');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('alert')).toContainText('cannot write to the repository');
});

test('adding a certification validates it, then commits the whole file', async ({ page }) => {
  const commits = await fakeGitHub(page);
  await signIn(page);
  await page.getByRole('button', { name: 'Certifications' }).click();
  await expect(page.getByRole('list', { name: 'Certifications entries' })).toContainText('Multimodal RAG');

  await page.getByRole('button', { name: 'Add entry' }).click();
  const save = page.getByRole('button', { name: 'Save to GitHub' });
  await expect(page.getByRole('alert')).toContainText('Title is required');
  await expect(save).toBeDisabled();

  await page.getByRole('textbox', { name: 'ID (required)' }).fill('test-cert');
  await page.getByRole('textbox', { name: 'Title (required)' }).fill('Test Certificate');
  await page.getByRole('textbox', { name: 'Issuer (required)' }).fill('Google Cloud');
  await page.getByRole('combobox', { name: 'Issuer logo' }).selectOption({ index: 1 });
  await page.getByRole('textbox', { name: 'Verification URL' }).fill('https://example.com/verify');
  await save.click();

  await expect(page.getByRole('status')).toContainText('Committed.');
  expect(commits).toHaveLength(1);
  expect(commits[0].path).toBe('src/content/certifications.json');
  const saved = JSON.parse(commits[0].text!) as Array<{ id: string; url?: string }>;
  expect(saved.at(-1)).toMatchObject({ id: 'test-cert', url: 'https://example.com/verify' });
  expect(saved.length).toBe(JSON.parse(readFileSync('src/content/certifications.json', 'utf-8')).length + 1);
});

test('a new blog post previews its Markdown and commits a draft file', async ({ page }) => {
  const commits = await fakeGitHub(page);
  await signIn(page);
  await page.getByRole('button', { name: 'Blog' }).click();
  await expect(page.getByRole('list', { name: 'Posts' })).toContainText('existing-post');

  await page.getByRole('button', { name: 'New post' }).click();
  await page.getByRole('textbox', { name: 'Title (required)' }).fill('Notes on rate limiting');
  await page.getByRole('textbox', { name: 'Summary (required)' }).fill('Token buckets in a Flask app.');
  await page.getByRole('textbox', { name: 'Article (required)' }).fill('## Why\n\nBecause **bursts** happen.');
  await page.getByRole('radio', { name: 'Preview' }).click();
  await expect(page.locator('.article h2')).toContainText('Why');
  await expect(page.locator('.article strong')).toHaveText('bursts');

  await page.getByRole('button', { name: 'Create post on GitHub' }).click();
  await expect(page.getByRole('status')).toContainText('Committed.');
  expect(commits[0].path).toBe('content/blog/notes-on-rate-limiting.md');
  expect(commits[0].text).toContain('title: "Notes on rate limiting"');
  expect(commits[0].text).toContain('draft: true');
});
