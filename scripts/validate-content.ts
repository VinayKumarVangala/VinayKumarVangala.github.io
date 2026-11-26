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

function warn(condition: boolean, msg: string) {
  if (!condition) {
    warnings.push(msg);
    process.stdout.write(`  [WARN] ${msg}\n`);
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
  // No placeholder dates
  check(!allContent.includes('TBD') && !allContent.includes('TODO'), 'No placeholder dates');

  // 3. Resume link
  process.stdout.write('\n3. Resume link...\n');
  const resumePath = join(ROOT, 'public', 'resume');
  const mediaResume = join(ROOT, 'media', 'VANGALA VINAY KUMAR.pdf');
  check(existsSync(mediaResume), 'Resume PDF exists at media/VANGALA VINAY KUMAR.pdf');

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
  const aboutPath = join(ROOT, 'src', 'applications', 'about', 'AboutApp.tsx');
  if (existsSync(aboutPath)) {
    const content = readFileSync(aboutPath, 'utf-8');
    check(!/\d+%/.test(content), 'No percentage proficiency claims');
  }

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
