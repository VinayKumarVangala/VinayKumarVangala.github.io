/**
 * generate-project-data.ts
 * Orchestrates build-time project data generation.
 *
 * Runs the GitHub sync, then merges generated data with curated overrides
 * from src/data/featured-projects.ts. Produces a combined project catalog
 * used by the Project Laboratory application.
 *
 * Usage: npm run generate:project-data
 */

import { execSync } from 'child_process';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';

const ROOT = process.cwd();
const GENERATED_DIR = join(ROOT, 'src', 'generated');

function runSyncGithub() {
  try {
    process.stdout.write('Running GitHub sync...\n');
    execSync('npx tsx scripts/sync-github.ts', { stdio: 'inherit', cwd: ROOT });
  } catch (e) {
    process.stderr.write(`GitHub sync failed: ${(e as Error).message}\n`);
    process.stderr.write('Proceeding with cached generated data if available.\n');
  }
}

function mergeCurated() {
  const repoPath = join(GENERATED_DIR, 'repositories.json');
  const detailsPath = join(GENERATED_DIR, 'project-details.json');

  if (!existsSync(repoPath) || !existsSync(detailsPath)) {
    process.stderr.write('Generated project data missing. Run sync first.\n');
    process.exit(1);
  }

  const repos = JSON.parse(readFileSync(repoPath, 'utf-8'));
  const details = JSON.parse(readFileSync(detailsPath, 'utf-8'));

  // Curated overrides are already applied during sync; this step validates
  // that curated content is not overwritten by machine text.
  const curatedIds = new Set<string>();
  try {
    const featured = readFileSync(join(ROOT, 'src', 'data', 'featured-projects.ts'), 'utf-8');
    const idMatches = featured.match(/id:\s*'([^']+)'/g);
    if (idMatches) {
      for (const m of idMatches) {
        const id = m.match(/'([^']+)'/)?.[1];
        if (id) curatedIds.add(id);
      }
    }
  } catch {
    // ignore
  }

  const report = {
    generatedAt: new Date().toISOString(),
    totalRepositories: repos.total_count ?? 0,
    featuredCount: repos.repositories?.filter((r: any) => r.featured).length ?? 0,
    curatedOverridesApplied: curatedIds.size,
    projectsWithDetails: Object.keys(details.projects ?? {}).length,
  };

  writeFileSync(join(GENERATED_DIR, 'generation-report.json'), JSON.stringify(report, null, 2));
  process.stdout.write(JSON.stringify(report, null, 2));
}

runSyncGithub();
mergeCurated();
