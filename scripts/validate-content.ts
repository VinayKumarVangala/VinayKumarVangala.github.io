/**
 * validate-content.ts
 * Content validation for VK's Workspace.
 *
 * Checks:
 * - No undefined profile fields
 * - No broken resume link
 * - No invented metrics
 * - No missing external URLs
 * - No misleading experience labels
 *
 * Usage: npm run validate:content
 */

import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

const ROOT = process.cwd();
const errors: string[] = [];
const warnings: string[] = [];

function check(condition: boolean, msg: string) {
  if (!condition) {
    errors.push(msg);
    process.stdout.write(`  [FAIL] ${msg}\n`);
  } else {
    process.stdout.write(`  [ok] ${msg}\n`);
  }
}

async function main() {
  process.stdout.write('=== Content Validation ===\n\n');

  // 1. Profile fields
  process.stdout.write('1. Profile fields...\n');
  const profilePath = join(ROOT, 'src', 'data', 'profile.ts');
  if (existsSync(profilePath)) {
    const content = readFileSync(profilePath, 'utf-8');
    check(content.includes("email: 'vinaykumarvangala05@gmail.com'"), 'Email present');
    check(content.includes("name: 'Vinay Kumar Vangala'"), 'Name present');
    check(content.includes('headline'), 'Headline present');
    check(content.includes('introduction'), 'Introduction present');
  } else {
    errors.push('profile.ts missing');
  }

  // 2. Experience entries - verify labels are valid
  process.stdout.write('\n2. Experience labels...\n');
  const expPath = join(ROOT, 'src', 'data', 'experience.ts');
  const validTypes = ['Employment', 'Internship', 'Volunteering', 'Leadership', 'Community'];
  let allContent = '';
  if (existsSync(expPath)) {
    allContent += readFileSync(expPath, 'utf-8');
  }
  if (existsSync(profilePath)) {
    allContent += readFileSync(profilePath, 'utf-8');
  }
  // Verify known valid types are referenced somewhere
  const foundTypes = validTypes.filter((t) => allContent.includes(t));
  check(foundTypes.length >= 3, `Experience types present (${foundTypes.join(', ')})`);
  // No placeholder dates. `TODO(owner):` comments are allowed: AGENTS.md uses them to mark facts the owner must supply.
  check(!allContent.includes('TBD'), 'No TBD placeholders');
  const datedFiles = ['work.ts', 'education.ts'].map((f) => readFileSync(join(ROOT, 'src', 'data', f), 'utf-8')).join('\n');
  const dates = Array.from(datedFiles.matchAll(/\b(?:start|end): '([^']*)'/g), (m) => m[1]);
  check(dates.length > 0 && dates.every((d) => /^\d{4}-(0[1-9]|1[0-2])$/.test(d)), `Dates in work.ts and education.ts are YYYY-MM (${dates.length} checked)`);

  // 3. Resume link
  process.stdout.write('\n3. Resume link...\n');
  const resumePdf = join(ROOT, 'public', 'resume', 'Vinay-Kumar-Vangala-Resume.pdf');
  check(existsSync(resumePdf), 'Resume PDF exists at public/resume/Vinay-Kumar-Vangala-Resume.pdf');

  // 4. External URLs
  process.stdout.write('\n4. External URLs...\n');
  const socialPath = join(ROOT, 'src', 'data', 'social-links.ts');
  if (existsSync(socialPath)) {
    const content = readFileSync(socialPath, 'utf-8');
    check(content.includes('github.com/VinayKumarVangala'), 'GitHub URL present');
    check(content.includes('linkedin.com/in/vinay-kumar-vangala'), 'LinkedIn URL present');
    check(content.includes('mailto:'), 'mailto link present');
  }

  // 5. No invented metrics - check for percentage/proficiency claims
  process.stdout.write('\n5. No invented metrics...\n');
  // Content lives in src/data; component files are skipped because CSS values such as 16.6% are not claims.
  const contentFiles = ['skills.ts', 'about.ts', 'profile.ts', 'work.ts', 'projects.ts'].map((f) => join(ROOT, 'src', 'data', f));
  const content = contentFiles.filter(existsSync).map((f) => readFileSync(f, 'utf-8')).join('\n');
  check(!/\d+\s*%/.test(content), 'No percentage proficiency claims in src/data');

  // 6. Generated data integrity
  process.stdout.write('\n6. Generated data integrity...\n');
  const genDir = join(ROOT, 'src', 'generated');
  const files = ['github-profile.json', 'repositories.json', 'project-details.json'];
  for (const f of files) {
    check(existsSync(join(genDir, f)), `Generated ${f} exists`);
  }

  // Summary
  process.stdout.write(`\n=== Summary ===\n`);
  process.stdout.write(`Errors: ${errors.length}\n`);
  process.stdout.write(`Warnings: ${warnings.length}\n`);
  if (errors.length > 0) {
    process.stdout.write('\nValidation FAILED:\n');
    errors.forEach((e) => process.stdout.write(`  - ${e}\n`));
    process.exit(1);
  } else {
    process.stdout.write('\nValidation PASSED\n');
  }
}

main().catch((e) => {
  process.stderr.write(`Validation error: ${(e as Error).message}\n`);
  process.exit(1);
});
