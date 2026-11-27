/**
 * Pure transforms from GitHub API payloads to the JSON files in src/generated/.
 * Kept free of I/O so they can be unit-tested with fixtures.
 */

export interface RawRepo {
  name: string;
  html_url: string;
  description: string | null;
  fork: boolean;
  archived: boolean;
  stargazers_count: number;
  language: string | null;
  pushed_at: string | null;
  updated_at: string;
  default_branch?: string;
  owner: { login: string };
}

export interface Repository {
  id: string;
  repoUrl: string;
  description: string | null;
  stars: number;
  language: string | null;
  updatedAt: string;
  archived: boolean;
}

/** Repositories the user owns and wrote: forks and other owners' repos are excluded. */
export const toRepositories = (repos: RawRepo[], login: string): Repository[] =>
  repos
    .filter((repo) => !repo.fork && repo.owner.login.toLowerCase() === login.toLowerCase())
    .map((repo) => ({
      id: repo.name,
      repoUrl: repo.html_url,
      description: repo.description,
      stars: repo.stargazers_count,
      language: repo.language,
      updatedAt: repo.pushed_at ?? repo.updated_at,
      archived: repo.archived,
    }))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

export type ContributionLevel = 0 | 1 | 2 | 3 | 4;

export interface RawCalendar {
  totalContributions: number;
  weeks: Array<{ contributionDays: Array<{ date: string; contributionCount: number; contributionLevel: string }> }>;
}

const LEVELS: Record<string, ContributionLevel> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

export const toCalendar = (calendar: RawCalendar) => ({
  total: calendar.totalContributions,
  weeks: calendar.weeks.map((week) => ({
    days: week.contributionDays.map((day) => ({
      date: day.date,
      count: day.contributionCount,
      level: LEVELS[day.contributionLevel] ?? 0,
    })),
  })),
});

export interface RawSearchItem {
  html_url: string;
  title: string;
  state: 'open' | 'closed';
  created_at: string;
  repository_url: string;
  pull_request?: { merged_at: string | null };
}

export interface ExternalContribution {
  repo: string;
  title: string;
  url: string;
  kind: 'pr' | 'issue';
  state: 'merged' | 'open' | 'closed';
  date: string;
}

/** PRs and issues authored in repositories the user does not own, newest first. */
export const toExternalContributions = (items: RawSearchItem[], login: string): ExternalContribution[] => {
  const seen = new Set<string>();
  return items
    .map((item): ExternalContribution => {
      const repo = item.repository_url.replace(/^https:\/\/api\.github\.com\/repos\//, '');
      const merged = Boolean(item.pull_request?.merged_at);
      return {
        repo,
        title: item.title,
        url: item.html_url,
        kind: item.pull_request ? 'pr' : 'issue',
        state: merged ? 'merged' : item.state,
        date: item.created_at,
      };
    })
    .filter((c) => c.repo.split('/')[0].toLowerCase() !== login.toLowerCase())
    .filter((c) => (seen.has(c.url) ? false : (seen.add(c.url), true)))
    .sort((a, b) => b.date.localeCompare(a.date));
};

export interface LanguageShare {
  name: string;
  bytes: number;
  percent: number;
}

/** Sums language bytes across repositories; languages past the top `limit` are grouped as Other. */
export const toLanguageShare = (perRepo: Array<Record<string, number>>, limit = 6): LanguageShare[] => {
  const totals = new Map<string, number>();
  for (const repo of perRepo) for (const [name, bytes] of Object.entries(repo)) totals.set(name, (totals.get(name) ?? 0) + bytes);
  const all = Array.from(totals, ([name, bytes]) => ({ name, bytes })).sort((a, b) => b.bytes - a.bytes);
  const sum = all.reduce((s, l) => s + l.bytes, 0);
  if (!sum) return [];
  const top = all.slice(0, limit);
  const rest = all.slice(limit).reduce((s, l) => s + l.bytes, 0);
  const rows = rest ? [...top, { name: 'Other', bytes: rest }] : top;
  return rows.map((row) => ({ ...row, percent: Math.round((row.bytes / sum) * 1000) / 10 }));
};

export interface MonthlyCommits {
  month: string;
  commits: number;
}

const monthKey = (date: Date) => `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;

/** Commits per month for the twelve months ending with `now`'s month, oldest first. */
export const toMonthlyCommits = (nodes: Array<{ occurredAt: string; commitCount: number }>, now: Date): MonthlyCommits[] => {
  const months = Array.from({ length: 12 }, (_, i) => monthKey(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11 + i, 1))));
  const counts = new Map(months.map((m) => [m, 0]));
  for (const node of nodes) {
    const key = monthKey(new Date(node.occurredAt));
    if (counts.has(key)) counts.set(key, (counts.get(key) ?? 0) + node.commitCount);
  }
  return months.map((month) => ({ month, commits: counts.get(month) ?? 0 }));
};
