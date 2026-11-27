/**
 * Markdown to sanitized article HTML. Pure (no file system), so the build and the /admin
 * preview render posts the same way.
 */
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
