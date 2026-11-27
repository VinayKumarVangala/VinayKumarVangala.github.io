/** npm run new:post "Title of the post" creates content/blog/<slug>.md as a draft dated today. */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const title = process.argv.slice(2).join(' ').trim();
if (!title) {
  process.stderr.write('Usage: npm run new:post "Title of the post"\n');
  process.exit(1);
}

const slug = title
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');
const dir = join(process.cwd(), 'content', 'blog');
const file = join(dir, `${slug}.md`);
if (existsSync(file)) {
  process.stderr.write(`content/blog/${slug}.md already exists\n`);
  process.exit(1);
}

const today = new Date().toISOString().slice(0, 10);
mkdirSync(dir, { recursive: true });
writeFileSync(
  file,
  ['---', `title: "${title.replace(/"/g, '\\"')}"`, `date: ${today}`, 'summary: ""', 'tags: []', 'draft: true', '---', '', ''].join('\n'),
);
process.stdout.write(`Created content/blog/${slug}.md (draft). Set draft: false to publish.\n`);
