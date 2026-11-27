/**
 * Lists the logo files present in public/media/orgs/ so OrgLogo can use a real
 * logo when one exists and a placeholder tile otherwise, without 404 requests.
 * Runs before dev and build; dropping a new <slug>.<ext> file in needs no code change.
 */
import { readdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, parse } from 'node:path';

const ORGS_DIR = join(process.cwd(), 'public', 'media', 'orgs');
const OUTPUT = join(process.cwd(), 'src', 'generated', 'org-logo-files.json');
const EXTENSION_PRIORITY = ['.svg', '.webp', '.png', '.jpg', '.jpeg'];

const files = existsSync(ORGS_DIR) ? readdirSync(ORGS_DIR) : [];
const bySlug: Record<string, string> = {};

for (const file of files) {
  const { name, ext } = parse(file);
  const rank = EXTENSION_PRIORITY.indexOf(ext.toLowerCase());
  if (rank === -1) continue;
  const current = bySlug[name];
  if (!current || rank < EXTENSION_PRIORITY.indexOf(parse(current).ext.toLowerCase())) {
    bySlug[name] = file;
  }
}

const sorted = Object.fromEntries(Object.entries(bySlug).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(OUTPUT, `${JSON.stringify(sorted, null, 2)}\n`);
