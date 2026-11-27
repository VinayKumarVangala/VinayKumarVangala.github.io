/**
 * Lists the optional media files present under public/media/ so the UI can use a
 * real file when one exists and a generated placeholder otherwise, without 404 requests.
 * Runs before dev and build; dropping a new file in needs no code change.
 *
 *   public/media/orgs/<slug>.<ext>      -> src/generated/org-logo-files.json
 *   public/media/projects/<id>.<ext>    -> src/generated/project-cover-files.json
 *   public/media/profile.<ext>          -> src/generated/profile-photo.json
 *   public/resume/*                     -> src/generated/resume-version.json (content hashes)
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, parse } from 'node:path';

const EXTENSION_PRIORITY = ['.svg', '.webp', '.png', '.jpg', '.jpeg'];

const manifestFor = (directory: string) => {
  const files = existsSync(directory) ? readdirSync(directory) : [];
  const byName: Record<string, string> = {};
  for (const file of files) {
    const { name, ext } = parse(file);
    const rank = EXTENSION_PRIORITY.indexOf(ext.toLowerCase());
    if (rank === -1) continue;
    const current = byName[name];
    if (!current || rank < EXTENSION_PRIORITY.indexOf(parse(current).ext.toLowerCase())) byName[name] = file;
  }
  return Object.fromEntries(Object.entries(byName).sort(([a], [b]) => a.localeCompare(b)));
};

const write = (sourceDir: string, output: string) => {
  const manifest = manifestFor(join(process.cwd(), 'public', 'media', sourceDir));
  writeFileSync(join(process.cwd(), 'src', 'generated', output), `${JSON.stringify(manifest, null, 2)}\n`);
};

write('orgs', 'org-logo-files.json');
write('projects', 'project-cover-files.json');

const photo = manifestFor(join(process.cwd(), 'public', 'media')).profile ?? null;
writeFileSync(join(process.cwd(), 'src', 'generated', 'profile-photo.json'), `${JSON.stringify({ file: photo }, null, 2)}\n`);

// Content hashes become a ?v= query on the resume URLs, so a replaced file is never served from
// a browser's cache under the old URL (GitHub Pages sends max-age=600, PDF viewers keep longer).
const contentHash = (...parts: string[]) => {
  const path = join(process.cwd(), ...parts);
  return existsSync(path) ? createHash('sha256').update(readFileSync(path)).digest('hex').slice(0, 10) : '';
};
writeFileSync(
  join(process.cwd(), 'src', 'generated', 'resume-version.json'),
  `${JSON.stringify({ pdf: contentHash('public', 'resume', 'Vinay-Kumar-Vangala-Resume.pdf'), preview: contentHash('public', 'resume', 'resume-preview.webp') }, null, 2)}
`,
);
