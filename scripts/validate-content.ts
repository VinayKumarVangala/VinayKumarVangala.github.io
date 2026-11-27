/**
 * Validates src/content/*.json with the same schema the /admin editor uses, plus the files
 * the site expects to exist. Runs in CI before every build: an admin commit that would break
 * the site stops here and the live site stays as it was.
 *
 * Usage: npm run validate:content
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { COLLECTIONS, validateCollection, validateSite, type Org, type SiteCopy } from '../src/content/schema';

const ROOT = process.cwd();
const errors: string[] = [];

const check = (condition: boolean, message: string) => {
  process.stdout.write(`  [${condition ? 'ok' : 'FAIL'}] ${message}\n`);
  if (!condition) errors.push(message);
};

const readJson = <T>(...parts: string[]): T => JSON.parse(readFileSync(join(ROOT, ...parts), 'utf-8')) as T;

process.stdout.write('=== Content validation ===\n\n1. Content files\n');
const orgSlugs = readJson<Org[]>('src', 'content', 'orgs.json').map((o) => o.slug);
for (const spec of Object.values(COLLECTIONS)) {
  const items = readJson<Array<Record<string, unknown>>>('src', 'content', spec.file);
  const problems = validateCollection(spec, items, orgSlugs);
  check(problems.length === 0 && items.length > 0, `${spec.file} (${items.length} entries)`);
  problems.forEach((p) => process.stdout.write(`      ${p}\n`));
}
const siteProblems = validateSite(readJson<SiteCopy>('src', 'content', 'site.json'));
check(siteProblems.length === 0, 'site.json');
siteProblems.forEach((p) => process.stdout.write(`      ${p}\n`));

process.stdout.write('\n2. No invented metrics\n');
const contentText = Object.values(COLLECTIONS)
  .map((spec) => readFileSync(join(ROOT, 'src', 'content', spec.file), 'utf-8'))
  .join('\n');
check(!/\d+\s*%/.test(contentText), 'No percentage claims in content');

process.stdout.write('\n3. Files the site links to\n');
check(existsSync(join(ROOT, 'public', 'resume', 'Vinay-Kumar-Vangala-Resume.pdf')), 'Resume PDF');
for (const f of ['github-profile.json', 'repositories.json', 'project-details.json', 'dsa-stats.json']) {
  check(existsSync(join(ROOT, 'src', 'generated', f)), `Generated ${f}`);
}

process.stdout.write(`\n${errors.length ? `Validation FAILED (${errors.length})` : 'Validation PASSED'}\n`);
if (errors.length) process.exit(1);
