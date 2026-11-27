/**
 * Markdown posts in content/blog/ to static output. No Markdown parser ships to the browser:
 *   <outDir>/index.json        post list (newest first) with reading time and table of contents
 *   <outDir>/posts/<slug>.html  sanitized article HTML
 *   <publicDir>/rss.xml, <publicDir>/sitemap-blog.xml
 * Files starting with "_" (the template) are ignored. Drafts are dropped unless includeDrafts is set.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, parse } from 'node:path';
import matter from 'gray-matter';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeSanitize from 'rehype-sanitize';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypeHighlight from 'rehype-highlight';
import rehypeStringify from 'rehype-stringify';
import type { Element, Root, RootContent } from 'hast';

export interface TocEntry {
  id: string;
  text: string;
  depth: 2 | 3;
}

export interface PostMeta {
  slug: string;
  title: string;
  date: string;
  summary: string;
  tags: string[];
  cover?: string;
  draft: boolean;
  readingMinutes: number;
  toc: TocEntry[];
}

export interface BuildOptions {
  contentDir: string;
  outDir: string;
  publicDir: string;
  siteUrl: string;
  includeDrafts: boolean;
}

const WORDS_PER_MINUTE = 220;

const textOf = (node: Root | RootContent): string =>
  node.type === 'text' ? node.value : 'children' in node ? node.children.map(textOf).join('') : '';

const collectToc = (toc: TocEntry[]) => () => (tree: Root) => {
  const visit = (node: Root | Element) => {
    for (const child of node.children) {
      if (child.type !== 'element') continue;
      if ((child.tagName === 'h2' || child.tagName === 'h3') && typeof child.properties?.id === 'string') {
        toc.push({ id: child.properties.id, text: textOf(child).trim(), depth: child.tagName === 'h2' ? 2 : 3 });
      }
      visit(child);
    }
  };
  visit(tree);
};

const lazyImages = () => (tree: Root) => {
  const visit = (node: Root | Element) => {
    for (const child of node.children) {
      if (child.type !== 'element') continue;
      if (child.tagName === 'img') child.properties = { ...child.properties, loading: 'lazy', decoding: 'async' };
      visit(child);
    }
  };
  visit(tree);
};

export const renderPost = async (markdown: string) => {
  const toc: TocEntry[] = [];
  const html = String(
    await unified()
      .use(remarkParse)
      .use(remarkGfm)
      .use(remarkRehype)
      // Sanitize the author's content first; the plugins after it only add trusted markup.
      .use(rehypeSanitize)
      .use(rehypeSlug)
      // Collect headings before the "#" anchors are appended, so the anchor text stays out of the table of contents.
      .use(collectToc(toc))
      .use(rehypeAutolinkHeadings, { behavior: 'append', properties: { className: ['heading-anchor'], ariaLabel: 'Link to this section' }, content: { type: 'text', value: '#' } })
      .use(rehypeHighlight, { detect: false })
      .use(lazyImages)
      .use(rehypeStringify)
      .process(markdown),
  );
  const words = markdown.split(/\s+/).filter(Boolean).length;
  return { html, toc, readingMinutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)) };
};

const escapeXml = (value: string) => value.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]!);

const toIsoDate = (value: unknown) => {
  const date = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(date.getTime())) throw new Error(`invalid date "${String(value)}"`);
  return date.toISOString().slice(0, 10);
};

export const buildBlog = async ({ contentDir, outDir, publicDir, siteUrl, includeDrafts }: BuildOptions) => {
  const files = existsSync(contentDir) ? readdirSync(contentDir).filter((f) => f.endsWith('.md') && !f.startsWith('_')) : [];
  const posts: Array<PostMeta & { html: string }> = [];

  for (const file of files) {
    const slug = parse(file).name;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw new Error(`${file}: file names must be lowercase-with-dashes`);
    const { data, content } = matter(readFileSync(join(contentDir, file), 'utf-8'));
    const draft = data.draft === true;
    if (draft && !includeDrafts) continue;
    if (typeof data.title !== 'string' || typeof data.summary !== 'string') throw new Error(`${file}: title and summary are required`);
    const rendered = await renderPost(content);
    posts.push({
      slug,
      title: data.title,
      date: toIsoDate(data.date),
      summary: data.summary,
      tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
      ...(typeof data.cover === 'string' ? { cover: data.cover } : {}),
      draft,
      readingMinutes: rendered.readingMinutes,
      toc: rendered.toc,
      html: rendered.html,
    });
  }

  posts.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));

  rmSync(join(outDir, 'posts'), { recursive: true, force: true });
  mkdirSync(join(outDir, 'posts'), { recursive: true });
  mkdirSync(publicDir, { recursive: true });
  for (const post of posts) writeFileSync(join(outDir, 'posts', `${post.slug}.html`), post.html);
  const index = posts.map(({ html: _html, ...meta }) => meta);
  writeFileSync(join(outDir, 'index.json'), `${JSON.stringify({ posts: index }, null, 2)}\n`);

  const site = siteUrl.endsWith('/') ? siteUrl : `${siteUrl}/`;
  const published = posts.filter((p) => !p.draft);
  const rss = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0">',
    '<channel>',
    "<title>Vinay Kumar Vangala's blog</title>",
    `<link>${escapeXml(site)}</link>`,
    '<description>Articles by Vinay Kumar Vangala</description>',
    ...published.map((p) =>
      [
        '<item>',
        `<title>${escapeXml(p.title)}</title>`,
        `<link>${escapeXml(`${site}#/blog/${p.slug}`)}</link>`,
        `<guid>${escapeXml(`${site}#/blog/${p.slug}`)}</guid>`,
        `<pubDate>${new Date(`${p.date}T00:00:00Z`).toUTCString()}</pubDate>`,
        `<description>${escapeXml(p.summary)}</description>`,
        '</item>',
      ].join(''),
    ),
    '</channel>',
    '</rss>',
  ].join('\n');
  writeFileSync(join(publicDir, 'rss.xml'), `${rss}\n`);

  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...published.map((p) => `<url><loc>${escapeXml(`${site}#/blog/${p.slug}`)}</loc><lastmod>${p.date}</lastmod></url>`),
    '</urlset>',
  ].join('\n');
  writeFileSync(join(publicDir, 'sitemap-blog.xml'), `${sitemap}\n`);

  return index;
};
