import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import rehypeStringify from 'rehype-stringify';
import type { Root, Element } from 'hast';

/** Points relative links at the repository on GitHub and relative images at the raw file host. */
const absoluteUrls = (repoUrl: string, branch: string) => () => (tree: Root) => {
  const rawBase = repoUrl.replace('https://github.com/', 'https://raw.githubusercontent.com/') + `/${branch}/`;
  const blobBase = `${repoUrl}/blob/${branch}/`;
  const visit = (node: Root | Element) => {
    for (const child of node.children) {
      if (child.type !== 'element') continue;
      const props = child.properties ?? {};
      const resolve = (value: unknown, base: string): string | undefined => {
        if (typeof value !== 'string' || !value) return undefined;
        return /^([a-z]+:|#|\/\/)/i.test(value) ? value : new URL(value.replace(/^\.\//, ''), base).href;
      };
      if (child.tagName === 'a') props.href = resolve(props.href, blobBase);
      if (child.tagName === 'img') props.src = resolve(props.src, rawBase);
      visit(child);
    }
  };
  visit(tree);
};

/** Opens README links in a new tab without giving the target page a handle on ours. */
const externalLinks = () => (tree: Root) => {
  const visit = (node: Root | Element) => {
    for (const child of node.children) {
      if (child.type !== 'element') continue;
      if (child.tagName === 'a' && typeof child.properties?.href === 'string' && /^https?:/.test(child.properties.href)) {
        child.properties.target = '_blank';
        child.properties.rel = ['noopener', 'noreferrer'];
      }
      visit(child);
    }
  };
  visit(tree);
};

const schema = {
  ...defaultSchema,
  attributes: { ...defaultSchema.attributes, a: [...(defaultSchema.attributes?.a ?? []), 'target', 'rel'] },
};

/** Markdown README to sanitized HTML. Raw HTML in the README is dropped, scripts can never survive. */
export const renderReadme = async (markdown: string, repoUrl: string, branch: string): Promise<string> => {
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(absoluteUrls(repoUrl, branch))
    .use(rehypeSanitize, schema)
    .use(externalLinks)
    .use(rehypeStringify)
    .process(markdown);
  return String(file);
};
