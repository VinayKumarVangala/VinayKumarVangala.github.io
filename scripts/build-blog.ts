/**
 * Builds the blog from content/blog/. `--prod` (used by `npm run build`) drops drafts;
 * without it (`npm run dev`) drafts are included so they can be previewed locally.
 */
import { join } from 'node:path';
import { buildBlog } from './blog/build';

const root = process.cwd();
const production = process.argv.includes('--prod');

buildBlog({
  contentDir: join(root, 'content', 'blog'),
  outDir: join(root, 'src', 'generated', 'blog'),
  publicDir: join(root, 'public'),
  siteUrl: process.env.SITE_URL ?? 'https://vinaykumarvangala.github.io/',
  includeDrafts: !production,
})
  .then((posts) => process.stdout.write(`build-blog: ${posts.length} post(s)${production ? '' : ' (drafts included)'}\n`))
  .catch((error: Error) => {
    process.stderr.write(`build-blog: ${error.message}\n`);
    process.exit(1);
  });
