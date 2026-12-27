/**
 * Build-time GitHub sync. Writes static JSON to src/generated/ so the browser never calls the API.
 *
 *   github-profile.json         profile header (plus public/media/github-avatar.png)
 *   repositories.json           owned, non-fork repositories
 *   project-details.json        sanitized README HTML per repository
 *   contributions.json          contribution calendar (GraphQL, needs a token)
 *   external-contributions.json per-repository commits, PRs, reviews and issues in repositories
 *                               the user does not own (GraphQL, needs a token)
 *   languages.json              language share across owned repositories
 *
 * Each section fails on its own and leaves the previous file in place.
 * `--soft` (used by `npm run build`) skips the sync unless GITHUB_TOKEN is set or it runs in CI,
 * so local builds stay offline.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { projects } from '../src/data/projects';
import { site } from '../src/data/profile';
import { matchRepo } from '../src/lib/repoMatch';
import { GitHubClient } from './github/client';
import { renderReadme } from './github/readme';
import {
  toCalendar,
  toLanguageShare,
  toRepoContributions,
  toCachedSource,
  toRepositories,
  toRepository,
  type RawCalendar,
  type RawRepo,
  type RawRepoActivity,
  type Repository,
} from './github/transform';

const LOGIN = 'VinayKumarVangala';
const GENERATED = join(process.cwd(), 'src', 'generated');
const AVATAR_PATH = join(process.cwd(), 'public', 'media', 'github-avatar.png');
const CONTRIBUTIONS_FILE = 'external-contributions.json';
/** Raw per-repository activity, read only by this script so a repository the token cannot reach keeps its data. */
const SOURCES_FILE = 'contribution-sources.json';

const soft = process.argv.includes('--soft');
const token = process.env.GITHUB_TOKEN;

const log = (message: string) => process.stdout.write(`${message}\n`);

const write = (file: string, data: unknown) => {
  writeFileSync(join(GENERATED, file), `${JSON.stringify(data, null, 2)}\n`);
  log(`  wrote src/generated/${file}`);
};

const readPrevious = <T>(file: string): T | null => {
  const path = join(GENERATED, file);
  try {
    return existsSync(path) ? (JSON.parse(readFileSync(path, 'utf-8')) as T) : null;
  } catch {
    return null;
  }
};

interface RawUser {
  login: string;
  name: string | null;
  bio: string | null;
  followers: number;
  public_repos: number;
  html_url: string;
  avatar_url: string;
}

const CALENDAR_QUERY = `query($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    id
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar { totalContributions weeks { contributionDays { date contributionCount contributionLevel } } }
    }
  }
}`;

interface CalendarResponse {
  user: { id: string; contributionsCollection: { contributionCalendar: RawCalendar } } | null;
}

/** Everything the user did in one repository: commits on every branch, PRs opened or reviewed, issues. */
const REPO_ACTIVITY_QUERY = `query($owner: String!, $name: String!, $userId: ID!, $login: String!, $authoredQuery: String!, $reviewedQuery: String!) {
  repository(owner: $owner, name: $name) {
    nameWithOwner url isPrivate description
    primaryLanguage { name }
    defaultBranchRef { ...branchCommits }
    refs(refPrefix: "refs/heads/", first: 50, orderBy: { field: TAG_COMMIT_DATE, direction: DESC }) { nodes { ...branchCommits } }
    issues(first: 50, filterBy: { createdBy: $login }) { nodes { title url state createdAt } }
  }
  authored: search(query: $authoredQuery, type: ISSUE, first: 50) {
    nodes { ... on PullRequest { title url state createdAt } }
  }
  reviewed: search(query: $reviewedQuery, type: ISSUE, first: 50) {
    nodes { ... on PullRequest { title url state createdAt reviews(first: 10, author: $login) { nodes { submittedAt } } } }
  }
}
fragment branchCommits on Ref {
  name
  target { ... on Commit { history(first: 100, author: { id: $userId }) { nodes { oid committedDate messageHeadline } } } }
}`;

type RepoActivityResponse = {
  repository: Omit<RawRepoActivity, 'authored' | 'reviewed'> | null;
  authored: RawRepoActivity['authored'];
  reviewed: RawRepoActivity['reviewed'];
};

const REPO_PATTERN = /^[\w.-]+\/[\w.-]+$/;
const isOthers = (repo: string) => repo.split('/')[0].toLowerCase() !== LOGIN.toLowerCase();

/** Repositories found by search, plus the ones listed in /admin: commits on feature branches are not searchable. */
const discoverContributionRepos = async (client: GitHubClient): Promise<string[]> => {
  const query = (q: string) => encodeURIComponent(`${q} -user:${LOGIN}`);
  const issues = await client.get<{ items: Array<{ repository_url: string }> }>(`/search/issues?q=${query(`involves:${LOGIN}`)}&per_page=100`);
  const commits = await client.get<{ items: Array<{ repository: { full_name: string } }> }>(`/search/commits?q=${query(`author:${LOGIN}`)}&per_page=100`);
  const found = [
    ...(site.contributionRepos ?? []),
    ...(issues?.items ?? []).map((i) => i.repository_url.replace(/^https:\/\/api\.github\.com\/repos\//, '')),
    ...(commits?.items ?? []).map((c) => c.repository.full_name),
  ];
  const unique = new Map<string, string>();
  for (const repo of found) if (REPO_PATTERN.test(repo) && isOthers(repo)) unique.set(repo.toLowerCase(), repo);
  return Array.from(unique.values());
};

/**
 * A repository the token cannot read (a private one, from CI) is rebuilt from its cached activity
 * in contribution-sources.json, so private work stays listed between local syncs.
 */
const syncContributions = async (client: GitHubClient, userId: string, syncedAt: string) => {
  const cached = readPrevious<{ sources?: RawRepoActivity[] }>(SOURCES_FILE)?.sources ?? [];
  const sources: RawRepoActivity[] = [];
  for (const repo of await discoverContributionRepos(client)) {
    const [owner, name] = repo.split('/');
    const data = await client.graphql<RepoActivityResponse>(REPO_ACTIVITY_QUERY, {
      owner,
      name,
      userId,
      login: LOGIN,
      authoredQuery: `repo:${repo} is:pr author:${LOGIN}`,
      reviewedQuery: `repo:${repo} is:pr reviewed-by:${LOGIN} -author:${LOGIN}`,
    });
    const source = data?.repository
      ? toCachedSource({ ...data.repository, authored: data.authored, reviewed: data.reviewed })
      : cached.find((c) => c.nameWithOwner.toLowerCase() === repo.toLowerCase());
    if (source) sources.push(source);
  }
  write(SOURCES_FILE, { sources, last_synced: syncedAt });
  write(CONTRIBUTIONS_FILE, { repos: toRepoContributions(sources, LOGIN), last_synced: syncedAt, status: 'synced' });
};

/** Repositories named owner/name in the project list. One that cannot be read keeps its previous entry. */
const syncProjectRepositories = async (client: GitHubClient): Promise<Repository[]> => {
  const previous = readPrevious<{ projectRepositories?: Repository[] }>('repositories.json')?.projectRepositories ?? [];
  const names = projects.flatMap((p) => (p.repo?.includes('/') ? [p.repo] : []));
  const results = await Promise.all(
    names.map(async (name) => {
      const raw = await client.get<RawRepo>(`/repos/${name}`);
      return raw ? { ...toRepository(raw), id: name } : previous.find((r) => r.id === name);
    }),
  );
  return results.filter((r) => r !== undefined);
};

const main = async () => {
  if (soft && !token && !process.env.CI) {
    log('sync-github: skipped (set GITHUB_TOKEN or run in CI to refresh src/generated/).');
    return;
  }
  mkdirSync(GENERATED, { recursive: true });
  const client = new GitHubClient(token);
  const now = new Date();
  const syncedAt = now.toISOString();
  log(`sync-github: ${LOGIN}${token ? '' : ' (no token: calendar and contributions skipped)'}`);

  const user = await client.get<RawUser>(`/users/${LOGIN}`);
  if (user) {
    const avatar = await client.download(`${user.avatar_url}${user.avatar_url.includes('?') ? '&' : '?'}s=160`);
    if (avatar) writeFileSync(AVATAR_PATH, avatar);
    write('github-profile.json', {
      login: user.login,
      name: user.name,
      bio: user.bio?.replace(/\s+/g, ' ').trim() || null,
      followers: user.followers,
      public_repos: user.public_repos,
      html_url: user.html_url,
      avatar: avatar ? 'media/github-avatar.png' : null,
      last_synced: syncedAt,
      status: 'synced',
    });
  }

  const rawRepos = await client.get<RawRepo[]>(`/users/${LOGIN}/repos?per_page=100&type=owner&sort=pushed`);
  if (rawRepos) {
    const repos = toRepositories(rawRepos, LOGIN);
    write('repositories.json', { repositories: repos, projectRepositories: await syncProjectRepositories(client), last_synced: syncedAt, status: 'synced' });

    // READMEs only for the resume projects: nothing else displays them, and they ship in the Projects chunk.
    const projectRepos = new Set(projects.flatMap((p) => matchRepo(p, repos)?.id ?? []));
    // A section is written only when every request in it succeeded; a partial result would replace good data.
    const readmes: Record<string, { readmeHtml: string }> = {};
    const languages: Array<Record<string, number>> = [];
    let readmesComplete = true;
    let languagesComplete = true;
    for (const repo of repos) {
      if (projectRepos.has(repo.id)) {
        const branch = rawRepos.find((r) => r.name === repo.id)?.default_branch ?? 'main';
        const markdown = await client.getRaw(`/repos/${LOGIN}/${repo.id}/readme`);
        if (markdown === undefined) readmesComplete = false;
        else if (markdown) readmes[repo.id] = { readmeHtml: await renderReadme(markdown, repo.repoUrl, branch) };
      }
      const bytes = await client.get<Record<string, number>>(`/repos/${LOGIN}/${repo.id}/languages`);
      if (bytes) languages.push(bytes);
      else languagesComplete = false;
    }
    if (readmesComplete) write('project-details.json', { projects: readmes, last_synced: syncedAt, status: 'synced' });
    if (languagesComplete) write('languages.json', { languages: toLanguageShare(languages), last_synced: syncedAt, status: 'synced' });
  }

  if (client.canUseGraphQL) {
    const from = new Date(now);
    from.setUTCFullYear(from.getUTCFullYear() - 1);
    const data = await client.graphql<CalendarResponse>(CALENDAR_QUERY, { login: LOGIN, from: from.toISOString(), to: syncedAt });
    if (data?.user) {
      write('contributions.json', { ...toCalendar(data.user.contributionsCollection.contributionCalendar), last_synced: syncedAt, status: 'synced' });
      await syncContributions(client, data.user.id, syncedAt);
    }
  }

  if (client.errors.length) {
    log(`sync-github: ${client.errors.length} request(s) failed; previous files kept for those sections:`);
    for (const error of client.errors) log(`  ${error}`);
  }
};

main().catch((error: Error) => {
  // A failed sync must never fail the build; the last committed data is still valid.
  log(`sync-github: ${error.message}`);
});
