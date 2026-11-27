import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildBlog } from './build';

let dir: string;
const paths = () => ({ contentDir: join(dir, 'content'), outDir: join(dir, 'out'), publicDir: join(dir, 'public') });

const post = (front: string, body: string) => `---\n${front}\n---\n\n${body}\n`;

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), 'blog-build-'));
  const { contentDir } = paths();
  mkdirSync(contentDir, { recursive: true });
  writeFileSync(
    join(contentDir, 'first-post.md'),
    post(
      'title: "Fixture post"\ndate: 2026-03-01\nsummary: "A summary & more"\ntags: [testing, ci]',
      '## Setup\n\nSome text.\n\n### Details\n\n```ts\nconst x = 1;\n```\n\n<script>alert(1)</script>\n\n![diagram](media/a.png)',
    ),
  );
  writeFileSync(join(contentDir, 'older-post.md'), post('title: "Older"\ndate: 2026-01-10\nsummary: "Older one"', 'Body.'));
  writeFileSync(join(contentDir, 'secret.md'), post('title: "Draft"\ndate: 2026-04-01\nsummary: "Not yet"\ndraft: true', 'Body.'));
  writeFileSync(join(contentDir, '_template.md'), post('title: "Template"\ndate: 2026-01-01\nsummary: "x"', 'Ignored.'));
});

afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe('blog build', () => {
  it('produces the HTML file, the index entry and the RSS item, and excludes drafts', async () => {
    const index = await buildBlog({ ...paths(), siteUrl: 'https://example.test', includeDrafts: false });
    const { outDir, publicDir } = paths();

    expect(index.map((p) => p.slug)).toEqual(['first-post', 'older-post']);
    const first = index[0];
    expect(first).toMatchObject({ title: 'Fixture post', date: '2026-03-01', tags: ['testing', 'ci'], draft: false });
    expect(first.readingMinutes).toBeGreaterThanOrEqual(1);
    expect(first.toc).toEqual([
      { id: 'setup', text: 'Setup', depth: 2 },
      { id: 'details', text: 'Details', depth: 3 },
    ]);

    const html = readFileSync(join(outDir, 'posts', 'first-post.html'), 'utf-8');
    expect(html).toContain('<h2 id="setup">');
    expect(html).toContain('hljs');
    expect(html).toContain('loading="lazy"');
    expect(html).not.toContain('<script');

    expect(existsSync(join(outDir, 'posts', 'secret.html'))).toBe(false);
    expect(existsSync(join(outDir, 'posts', '_template.html'))).toBe(false);

    const rss = readFileSync(join(publicDir, 'rss.xml'), 'utf-8');
    expect(rss).toContain('<title>Fixture post</title>');
    expect(rss).toContain('https://example.test/#/blog/first-post');
    expect(rss).toContain('A summary &amp; more');
    expect(rss).not.toContain('Draft');

    expect(readFileSync(join(publicDir, 'sitemap-blog.xml'), 'utf-8')).toContain('<loc>https://example.test/#/blog/older-post</loc>');
  });

  it('includes drafts for local preview, flagged as drafts', async () => {
    const index = await buildBlog({ ...paths(), siteUrl: 'https://example.test', includeDrafts: true });
    expect(index.find((p) => p.slug === 'secret')?.draft).toBe(true);
    expect(readFileSync(join(paths().publicDir, 'rss.xml'), 'utf-8')).not.toContain('Draft');
  });

  it('rejects posts without a title or summary', async () => {
    const bad = mkdtempSync(join(tmpdir(), 'blog-bad-'));
    writeFileSync(join(bad, 'no-title.md'), post('date: 2026-01-01', 'x'));
    await expect(buildBlog({ contentDir: bad, outDir: join(bad, 'o'), publicDir: join(bad, 'p'), siteUrl: 'x', includeDrafts: false })).rejects.toThrow(
      'title and summary are required',
    );
    rmSync(bad, { recursive: true, force: true });
  });
});
