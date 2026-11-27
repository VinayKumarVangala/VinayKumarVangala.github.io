import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parsePost, serializePost, slugify, validatePost } from './frontmatter';

describe('blog frontmatter', () => {
  it('round-trips a post, including quotes and colons in strings', () => {
    const post = { title: 'Rate limiting: "token" buckets', date: '2026-11-27', summary: 'Why: notes', tags: ['backend', 'security'], cover: '', draft: true, body: '## Hello\n\nText with --- inside.\n' };
    expect(parsePost(serializePost(post))).toEqual(post);
  });

  it('reads the shipped template, ignoring its comments', () => {
    const template = readFileSync(join(process.cwd(), 'content', 'blog', '_template.md'), 'utf-8');
    const post = parsePost(template);
    expect(post.title).toBe('Title shown in the list and the reader');
    expect(post.date).toBe('2026-01-31');
    expect(post.tags).toEqual(['backend', 'devops']);
    expect(post.draft).toBe(true);
    expect(post.body).toContain('Write the article in Markdown.');
  });

  it('serializes in the format the build expects', () => {
    const text = serializePost({ title: 'T', date: '2026-01-02', summary: 'S', tags: [], cover: '', draft: false, body: 'Body' });
    expect(text).toBe('---\ntitle: "T"\ndate: 2026-01-02\nsummary: "S"\ntags: []\n---\n\nBody\n');
  });

  it('makes slugs and validates required fields', () => {
    expect(slugify('Hello, World: Part 2!')).toBe('hello-world-part-2');
    expect(validatePost({ title: '', date: '2026-1-2', summary: '', tags: [], cover: '', draft: false, body: '' }, 'Bad Slug')).toHaveLength(5);
  });
});
