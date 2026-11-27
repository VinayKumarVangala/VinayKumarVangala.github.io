/**
 * Build-time GitHub sync. Writes static JSON to src/generated/ so the browser never calls the API.
 *
 *   github-profile.json         profile header (plus public/media/github-avatar.png)
 *   repositories.json           owned, non-fork repositories
 *   project-details.json        sanitized README HTML per repository
 *   contributions.json          contribution calendar (GraphQL, needs a token)
 *   commit-rhythm.json          commits per month, last 12 months (GraphQL, needs a token)
 *   external-contributions.json PRs and issues in repositories the user does not own
 *   languages.json              language share across owned repositories
 *
 * Each section fails on its own and leaves the previous file in place.
 * `--soft` (used by `npm run build`) skips the sync unless GITHUB_TOKEN is set or it runs in CI,
 * so local builds stay offline.
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { projects } from '../src/data/projects';
import { matchRepo } from '../src/lib/repoMatch';
import { GitHubClient } from './github/client';
import { renderReadme } from './github/readme';
import {
  toCalendar,
  toExternalContributions,
  toLanguageShare,
  toMonthlyCommits,
  toRepositories,
  type RawCalendar,
  type RawRepo,
  type RawSearchItem,
} from './github/transform';

const LOGIN = 'VinayKumarVangala';
const GENERATED = join(process.cwd(), 'src', 'generated');
const AVATAR_PATH = join(process.cwd(), 'public', 'media', 'github-avatar.png');

const soft = process.argv.includes('--soft');
const token = process.env.GITHUB_TOKEN;

const log = (message: string) => process.stdout.write(`${message}\n`);

const write = (file: string, data: unknown) => {
  writeFileSync(join(GENERATED, file), `${JSON.stringify(data, null, 2)}\n`);
  log(`  wrote src/generated/${file}`);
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
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar { totalContributions weeks { contributionDays { date contributionCount contributionLevel } } }
      commitContributionsByRepository(maxRepositories: 100) {
        contributions(first: 100) { nodes { occurredAt commitCount } }
      }
    }
  }
}`;

interface CalendarResponse {
  user: {
    contributionsCollection: {
      contributionCalendar: RawCalendar;
      commitContributionsByRepository: Array<{ contributions: { nodes: Array<{ occurredAt: string; commitCount: number }> } }>;
    };
  } | null;
}

const main = async () => {
  if (soft && !token && !process.env.CI) {
    log('sync-github: skipped (set GITHUB_TOKEN or run in CI to refresh src/generated/).');
    return;
  }
  mkdirSync(GENERATED, { recursive: true });
  const client = new GitHubClient(token);
  const now = new Date();
  const syncedAt = now.toISOString();
  log(`sync-github: ${LOGIN}${token ? '' : ' (no token: calendar and commit rhythm skipped)'}`);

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
    write('repositories.json', { repositories: repos, last_synced: syncedAt, status: 'synced' });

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

  const search = async (type: 'pr' | 'issue') =>
    client.get<{ items: RawSearchItem[] }>(`/search/issues?q=${encodeURIComponent(`author:${LOGIN} -user:${LOGIN} type:${type}`)}&per_page=100&sort=created`);
  const [prs, issues] = [await search('pr'), await search('issue')];
  if (prs && issues) {
    write('external-contributions.json', {
      items: toExternalContributions([...prs.items, ...issues.items], LOGIN),
      last_synced: syncedAt,
      status: 'synced',
    });
  }

  if (client.canUseGraphQL) {
    const from = new Date(now);
    from.setUTCFullYear(from.getUTCFullYear() - 1);
    const data = await client.graphql<CalendarResponse>(CALENDAR_QUERY, { login: LOGIN, from: from.toISOString(), to: syncedAt });
    const collection = data?.user?.contributionsCollection;
    if (collection) {
      write('contributions.json', { ...toCalendar(collection.contributionCalendar), last_synced: syncedAt, status: 'synced' });
      const nodes = collection.commitContributionsByRepository.flatMap((r) => r.contributions.nodes);
      write('commit-rhythm.json', { months: toMonthlyCommits(nodes, now), last_synced: syncedAt, status: 'synced' });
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
