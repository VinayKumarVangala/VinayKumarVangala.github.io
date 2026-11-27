/**
 * Reads and writes the small, fixed frontmatter used by content/blog/*.md.
 * Only the fields the blog build understands are kept; the body is untouched.
 */
export interface PostFields {
  title: string;
  date: string;
  summary: string;
  tags: string[];
  cover: string;
  draft: boolean;
}

export interface PostFile extends PostFields {
  body: string;
}

const quote = (value: string) => `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;

const unquote = (raw: string) => {
  const value = raw.trim();
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    return value.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, '\\');
  }
  return value;
};

const stripComment = (raw: string) => {
  // Only strip " # comment" outside quotes, the way the template uses comments.
  let inQuote: string | null = null;
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i];
    if (inQuote) {
      if (c === inQuote && raw[i - 1] !== '\\') inQuote = null;
    } else if (c === '"' || c === "'") inQuote = c;
    else if (c === '#' && (i === 0 || /\s/.test(raw[i - 1]))) return raw.slice(0, i).trimEnd();
  }
  return raw;
};

export const parsePost = (markdown: string): PostFile => {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  const fields: PostFields = { title: '', date: '', summary: '', tags: [], cover: '', draft: false };
  if (!match) return { ...fields, body: markdown };
  for (const line of match[1].split(/\r?\n/)) {
    const kv = stripComment(line).match(/^(\w+):\s*(.*)$/);
    if (!kv) continue;
    const [, key, raw] = kv;
    if (key === 'tags') {
      const inner = raw.trim().replace(/^\[|\]$/g, '');
      fields.tags = inner ? inner.split(',').map((t) => unquote(t)).filter(Boolean) : [];
    } else if (key === 'draft') fields.draft = raw.trim() === 'true';
    else if (key === 'title' || key === 'date' || key === 'summary' || key === 'cover') fields[key] = unquote(raw);
  }
  return { ...fields, body: match[2].replace(/^\r?\n/, '') };
};

export const serializePost = (post: PostFile) => {
  const lines = [
    '---',
    `title: ${quote(post.title)}`,
    `date: ${post.date}`,
    `summary: ${quote(post.summary)}`,
    `tags: [${post.tags.map((t) => t.trim()).filter(Boolean).join(', ')}]`,
    ...(post.cover.trim() ? [`cover: ${post.cover.trim()}`] : []),
    ...(post.draft ? ['draft: true'] : []),
    '---',
  ];
  return `${lines.join('\n')}\n\n${post.body.replace(/\s+$/, '')}\n`;
};

export const slugify = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);

export const validatePost = (post: PostFile, slug: string) => {
  const errors: string[] = [];
  if (!post.title.trim()) errors.push('Title is required');
  if (!post.summary.trim()) errors.push('Summary is required');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(post.date)) errors.push('Date must be YYYY-MM-DD');
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) errors.push('URL slug must be lowercase-with-dashes');
  if (!post.body.trim()) errors.push('The article is empty');
  return errors;
};
