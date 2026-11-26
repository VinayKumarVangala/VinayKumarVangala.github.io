/**
 * sync-github.ts
 * Build-time GitHub project data discovery for VK's Workspace.
 *
 * Runs `npm run sync:github`. Fetches public GitHub metadata for the owner,
 * extracts README-derived project details, and writes static JSON files to
 * src/generated/. Owner-authored overrides in src/data/featured-projects.ts
 * are preserved — never overwritten without review.
 *
 * No tokens are embedded. GITHUB_TOKEN may be set in the environment for
 * higher rate limits; otherwise unauthenticated requests are used.
 */

import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';

const GITHUB_USERNAME = 'VinayKumarVangala';
const GITHUB_API = 'https://api.github.com';
const GENERATED_DIR = join(process.cwd(), 'src', 'generated');
const CURATED_DIR = join(process.cwd(), 'src', 'data');

// README filename variations (per AGENTS.md §4.1)
const README_FILENAMES = [
  'README.md',
  'README.MD',
  'README',
  'README.markdown',
  'README.rst',
  'README.txt',
];

// Targeted repo files to inspect (never download everything)
const TARGET_FILES = ['package.json', 'requirements.txt', 'Dockerfile', 'docker-compose.yml', 'LICENSE'];

// Rate limit thresholds
const RATE_LIMIT_WARNING = 100;
const RATE_LIMIT_CRITICAL = 10;

interface GitHubUser {
  login: string;
  name?: string | null;
  bio?: string | null;
  location?: string | null;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string | null;
  updated_at: string | null;
  html_url: string;
  avatar_url?: string | null;
}

interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  topics: string[];
  updated_at: string;
  default_branch: string;
  fork: boolean;
  archived: boolean;
  size: number;
}

interface GitHubContent {
  name: string;
  type: 'file' | 'dir';
  download_url?: string | null;
  content?: string | null;
  encoding?: string | null;
}

interface RateLimit {
  limit: number;
  remaining: number;
  reset: number;
}

interface SyncSummary {
  fetchedAt: string;
  username: string;
  userProfile: { login: string; public_repos: number };
  repositoriesFetched: number;
  repositoriesIncluded: number;
  forksExcluded: number;
  readmesExtracted: number;
  readmesMissing: number;
  rateLimit?: RateLimit;
  errors: string[];
  warnings: string[];
}

let rateLimitInfo: RateLimit | null = null;
const errors: string[] = [];
const warnings: string[] = [];

function log(msg: string) {
  process.stdout.write(`${msg}\n`);
}

function warn(msg: string) {
  warnings.push(msg);
  log(`  [WARN] ${msg}`);
}

function err(msg: string) {
  errors.push(msg);
  log(`  [ERROR] ${msg}`);
}

async function fetchGitHub<T>(path: string): Promise<T | null> {
  const url = `${GITHUB_API}${path}`;
  const token = process.env.GITHUB_TOKEN;
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'vk-workspace-sync/1.0',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const res = await fetch(url, { headers });
    const remainingRaw = res.headers.get('x-ratelimit-remaining');
    const limitRaw = res.headers.get('x-ratelimit-limit');
    const resetRaw = res.headers.get('x-ratelimit-reset');
    if (remainingRaw && limitRaw && resetRaw) {
      rateLimitInfo = {
        remaining: parseInt(remainingRaw, 10),
        limit: parseInt(limitRaw, 10),
        reset: parseInt(resetRaw, 10),
      };
    }

    if (res.status === 403 && rateLimitInfo && rateLimitInfo.remaining === 0) {
      const resetDate = new Date(rateLimitInfo.reset * 1000).toLocaleString();
      err(`GitHub API rate limit exhausted. Resets at ${resetDate}. Using cached data.`);
      return null;
    }

    if (!res.ok) {
      err(`GitHub API ${res.status} for ${path}: ${res.statusText}`);
      return null;
    }

    const data = (await res.json()) as T;
    return data;
  } catch (e) {
    err(`Network error fetching ${path}: ${(e as Error).message}`);
    return null;
  }
}

async function fetchRepoReadme(repo: GitHubRepo): Promise<{ content: string | null; filename: string | null }> {
  for (const filename of README_FILENAMES) {
    const data = await fetchGitHub<GitHubContent>(`/repos/${GITHUB_USERNAME}/${repo.name}/contents/${filename}`);
    if (data && data.download_url) {
      // Fetch raw content
      const raw = await fetchGitHub<string>(data.download_url.replace(/^https:\/\/raw\.githubusercontent\.com\//, 'https://api.github.com/repos/') );
      if (raw !== null) {
        // data.download_url points to raw.githubusercontent; fetch it directly
        try {
          const rawRes = await fetch(data.download_url, {
            headers: { 'User-Agent': 'vk-workspace-sync/1.0' },
          });
          if (rawRes.ok) {
            const text = await rawRes.text();
            return { content: text, filename };
          }
        } catch (e) {
          warn(`Failed to fetch raw README ${filename} for ${repo.name}: ${(e as Error).message}`);
        }
      } else if (data.content) {
        // base64 encoded content from API
        try {
          const text = Buffer.from(data.content, 'base64').toString('utf-8');
          return { content: text, filename };
        } catch {
          // fall through
        }
      }
    }
  }
  return { content: null, filename: null };
}

function categorizeRepo(repo: GitHubRepo, readme: string | null): string[] {
  const cats: string[] = [];
  const text = `${repo.name} ${repo.description || ''} ${readme || ''} ${repo.topics.join(' ')}`.toLowerCase();
  const lang = (repo.language || '').toLowerCase();

  const rules: [string, RegExp[]][] = [
    ['Backend', [/\bapi\b/, /\bexpress\b/, /\bfastapi\b/, /\bflask\b/, /\bbackend\b/, /\brest\b/]],
    ['Cloud', [/\baws\b/, /\bgcp\b/, /\bazure\b/, /\bcloud\b/, /\bs3\b/, /\bec2\b/]],
    ['DevOps', [/\bci\/cd\b/, /\bgithub actions\b/, /\bdocker\b/, /\bkubernetes\b/, /\bpipeline\b/]],
    ['AI/ML', [/\bml\b/, /\bai\b/, /\bllm\b/, /\btensorflow\b/, /\bscikit-learn\b/, /\bfine.tun\b/]],
    ['MLOps', [/\bmlops\b/, /\bmodel deployment\b/, /\bml pipeline\b/]],
    ['Cybersecurity', [/\bsecurity\b/, /\bforensic\b/, /\byara\b/, /\bddos\b/, /\bvulnerab\b/]],
    ['Networking', [/\bnetwork\b/, /\bwebrtc\b/, /\bsocket\b/, /\brouting\b/]],
    ['Distributed Systems', [/\bmicroservice\b/, /\bdistributed\b/, /\bevent-driven\b/, /\bnats\b/]],
    ['Developer Tools', [/\bcli\b/, /\btool\b/, /\bchatbot\b/, /\bsdk\b/]],
    ['Open Source', [/\bopen.?source\b/, /\bcommunity\b/, /\bcontribut\b/]],
    ['Web Applications', [/\breact\b/, /\bnext\.js\b/, /\bvue\b/, /\bweb app\b/, /\bfrontend\b/]],
  ];

  for (const [cat, patterns] of rules) {
    if (patterns.some((p) => p.test(text))) {
      cats.push(cat);
    }
  }

  if (cats.length === 0) {
    cats.push('Web Applications');
  }

  return cats;
}

function determineStatus(repo: GitHubRepo): 'active' | 'archived' | 'prototype' {
  if (repo.archived) return 'archived';
  const daysSinceUpdate = (Date.now() - new Date(repo.updated_at).getTime()) / (1000 * 60 * 60 * 24);
  if (daysSinceUpdate > 365) return 'prototype';
  return 'active';
}

function loadCuratedOverrides(): Record<string, { featured: boolean; displayOrder?: number; customTitle?: string; customDescription?: string; category?: string[] }> {
  const overrides: Record<string, { featured: boolean; displayOrder?: number; customTitle?: string; customDescription?: string; category?: string[] }> = {};

  try {
    const featuredPath = join(CURATED_DIR, 'featured-projects.ts');
    if (existsSync(featuredPath)) {
      const content = readFileSync(featuredPath, 'utf-8');
      // Lightweight extraction: parse id, featured, displayOrder, customTitle, customDescription, category
      const idMatches = content.match(/id:\s*'([^']+)'/g);
      if (idMatches) {
        for (const match of idMatches) {
          const id = match.match(/'([^']+)'/)?.[1];
          if (!id) continue;
          const blockStart = content.indexOf(`id: '${id}'`);
          const blockEnd = content.indexOf('},', blockStart);
          const block = content.slice(blockStart, blockEnd !== -1 ? blockEnd + 2 : blockStart + 200);

          const featuredMatch = block.match(/featured:\s*(true|false)/);
          const orderMatch = block.match(/displayOrder:\s*(\d+)/);
          const titleMatch = block.match(/customTitle:\s*'([^']*)'/);
          const descMatch = block.match(/customDescription:\s*'([^']*)'/);
          const catMatch = block.match(/category:\s*\[([^\]]*)\]/);

          overrides[id] = {
            featured: featuredMatch ? featuredMatch[1] === 'true' : true,
            displayOrder: orderMatch ? parseInt(orderMatch[1], 10) : undefined,
            customTitle: titleMatch ? titleMatch[1] : undefined,
            customDescription: descMatch ? descMatch[1] : undefined,
            category: catMatch
              ? catMatch[1].split(',').map((c) => c.replace(/'/g, '').trim()).filter(Boolean)
              : undefined,
          };
        }
      }
    }
  } catch (e) {
    warn(`Could not parse curated overrides: ${(e as Error).message}`);
  }

  return overrides;
}

function readCachedJson<T>(path: string): T | null {
  try {
    if (!existsSync(path)) return null;
    return JSON.parse(readFileSync(path, 'utf-8')) as T;
  } catch {
    return null;
  }
}

async function main() {
  const startTime = new Date().toISOString();
  log(`=== VK's Workspace — GitHub Sync ===\nStarted: ${startTime}\n`);

  mkdirSync(GENERATED_DIR, { recursive: true });

  // 1. Fetch public user profile
  log('1. Fetching public user profile...');
  const user = await fetchGitHub<GitHubUser>(`/users/${GITHUB_USERNAME}`);
  const profileData = user
    ? {
        login: user.login,
        name: user.name ?? null,
        bio: user.bio ?? null,
        location: user.location ?? null,
        public_repos: user.public_repos,
        followers: user.followers,
        following: user.following,
        created_at: user.created_at,
        updated_at: user.updated_at,
        html_url: user.html_url,
        avatar_url: user.avatar_url ?? null,
        source: 'github-api',
        last_synced: startTime,
        status: 'synced' as const,
      }
    : {
        ...(readCachedJson(join(GENERATED_DIR, 'github-profile.json')) as any) ?? {},
        status: 'cached' as const,
        last_synced: startTime,
      };

  writeFileSync(join(GENERATED_DIR, 'github-profile.json'), JSON.stringify(profileData, null, 2));
  log(`   Profile: ${profileData.login} (${profileData.public_repos} public repos)`);

  // 2. Fetch public repositories
  log('\n2. Fetching public repositories...');
  let repos: GitHubRepo[] = [];
  let page = 1;
  let keepFetching = true;

  while (keepFetching) {
    const pageRepos = await fetchGitHub<GitHubRepo[]>(
      `/users/${GITHUB_USERNAME}/repos?per_page=100&page=${page}&sort=updated&direction=desc`
    );
    if (!pageRepos || pageRepos.length === 0) {
      keepFetching = false;
      break;
    }
    repos = repos.concat(pageRepos);
    page++;
    if (page > 10) {
      warn('Stopping repo fetch after 10 pages (safety limit).');
      break;
    }
  }

  const forksExcluded = repos.filter((r) => r.fork).length;
  const includedRepos = repos.filter((r) => !r.fork);
  log(`   Found ${repos.length} repos, excluding ${forksExcluded} forks → ${includedRepos.length} included`);

  // 3. Extract READMEs and build project details
  log('\n3. Extracting READMEs and project details...');
  const projectDetails: Record<string, any> = {};
  let readmesExtracted = 0;
  let readmesMissing = 0;

  const curated = loadCuratedOverrides();

  for (const repo of includedRepos) {
    log(`   Processing ${repo.name}...`);
    const { content: readme, filename } = await fetchRepoReadme(repo);

    if (readme) {
      readmesExtracted++;
      log(`     README found: ${filename}`);
    } else {
      readmesMissing++;
      log(`     No README found`);
    }

    const categories = categorizeRepo(repo, readme);
    const status = determineStatus(repo);
    const override = curated[repo.name];

    const featured = override?.featured ?? false;
    const displayOrder = override?.displayOrder ?? includedRepos.length;
    const customTitle = override?.customTitle ?? repo.name;
    const customDescription = override?.customDescription ?? repo.description ?? null;
    const category = override?.category ?? categories;

    projectDetails[repo.name] = {
      id: repo.name,
      name: customTitle,
      shortDescription: customDescription ?? repo.description ?? '',
      description: readme ? readme.slice(0, 500) : undefined,
      problemStatement: undefined,
      goals: undefined,
      features: undefined,
      architecture: undefined,
      technologies: [repo.language].filter(Boolean) as string[],
      category,
      status,
      repoUrl: repo.html_url,
      readmeUrl: `${repo.html_url}/blob/${repo.default_branch}/${filename ?? 'README.md'}`,
      previewImage: undefined,
      featured,
      displayOrder,
      source: 'discovered' as const,
      verification: 'Derived' as const,
      lastSynced: startTime,
      github: {
        stars: repo.stargazers_count,
        language: repo.language ?? null,
        topics: repo.topics,
        updatedAt: repo.updated_at,
        defaultBranch: repo.default_branch,
        archived: repo.archived,
        fork: repo.fork,
        size: repo.size,
      },
      readmeSource: filename ?? null,
      readmeExcerpt: readme ? readme.slice(0, 300) : null,
    };

    // Small delay to be polite to the API
    await new Promise((r) => setTimeout(r, 50));
  }

  // 4. Sort by display order
  const sortedRepos = Object.values(projectDetails).sort(
    (a: any, b: any) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999)
  );

  // 5. Write repositories.json
  const repositoriesData = {
    total_count: includedRepos.length,
    repositories: sortedRepos.map((r: any) => ({
      id: r.id,
      name: r.name,
      shortDescription: r.shortDescription,
      category: r.category,
      status: r.status,
      repoUrl: r.repoUrl,
      stars: r.github.stars,
      language: r.github.language,
      topics: r.github.topics,
      updatedAt: r.github.updatedAt,
      featured: r.featured,
      source: r.source,
    })),
    source: 'github-api' as const,
    last_synced: startTime,
    status: 'synced' as const,
    forks_excluded: forksExcluded,
  };
  writeFileSync(join(GENERATED_DIR, 'repositories.json'), JSON.stringify(repositoriesData, null, 2));

  // 6. Write project-details.json
  const projectDetailsData = {
    projects: projectDetails,
    source: 'github-api' as const,
    last_synced: startTime,
    status: 'synced' as const,
    readmes_extracted: readmesExtracted,
    readmes_missing: readmesMissing,
  };
  writeFileSync(join(GENERATED_DIR, 'project-details.json'), JSON.stringify(projectDetailsData, null, 2));

  // 7. Summary
  const summary: SyncSummary = {
    fetchedAt: startTime,
    username: GITHUB_USERNAME,
    userProfile: { login: profileData.login, public_repos: profileData.public_repos },
    repositoriesFetched: repos.length,
    repositoriesIncluded: includedRepos.length,
    forksExcluded,
    readmesExtracted,
    readmesMissing,
    rateLimit: rateLimitInfo,
    errors,
    warnings,
  };

  log('\n=== Sync Summary ===');
  log(`  Repositories fetched: ${summary.repositoriesFetched}`);
  log(`  Repositories included: ${summary.repositoriesIncluded}`);
  log(`  Forks excluded: ${summary.forksExcluded}`);
  log(`  READMEs extracted: ${summary.readmesExtracted}`);
  log(`  READMEs missing: ${summary.readmesMissing}`);
  if (summary.rateLimit) {
    log(`  Rate limit remaining: ${summary.rateLimit.remaining}/${summary.rateLimit.limit}`);
  }
  if (errors.length > 0) {
    log(`  Errors: ${errors.length}`);
    errors.forEach((e) => log(`    - ${e}`));
  }
  if (warnings.length > 0) {
    log(`  Warnings: ${warnings.length}`);
    warnings.forEach((w) => log(`    - ${w}`));
  }

  writeFileSync(
    join(GENERATED_DIR, 'sync-summary.json'),
    JSON.stringify(summary, null, 2)
  );

  log('\n=== Sync complete ===');
  if (errors.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((e) => {
  err(`Fatal sync error: ${(e as Error).message}`);
  process.exitCode = 1;
});
