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

export const toRepository = (repo: RawRepo): Repository => ({
  id: repo.name,
  repoUrl: repo.html_url,
  description: repo.description,
  stars: repo.stargazers_count,
  language: repo.language,
  updatedAt: repo.pushed_at ?? repo.updated_at,
  archived: repo.archived,
});

/** Repositories the user owns and wrote: forks and other owners' repos are excluded. */
export const toRepositories = (repos: RawRepo[], login: string): Repository[] =>
  repos
    .filter((repo) => !repo.fork && repo.owner.login.toLowerCase() === login.toLowerCase())
    .map(toRepository)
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

interface RawCommit {
  oid: string;
  committedDate: string;
  messageHeadline: string;
}

interface RawBranch {
  name: string;
  target: { history?: { nodes: RawCommit[] } } | null;
}

interface RawPullRequest {
  title: string;
  url: string;
  state: 'OPEN' | 'CLOSED' | 'MERGED';
  createdAt: string;
  reviews?: { nodes: Array<{ submittedAt: string | null }> };
}

/** One repository's activity as returned by REPO_ACTIVITY_QUERY in sync-github.ts. */
export interface RawRepoActivity {
  nameWithOwner: string;
  url: string;
  isPrivate: boolean;
  description: string | null;
  primaryLanguage: { name: string } | null;
  defaultBranchRef: RawBranch | null;
  /** The most recently updated branches; the user's commits on each. */
  refs: { nodes: RawBranch[] };
  /** Search results; a non-PR result arrives as an empty object. */
  authored: { nodes: Array<RawPullRequest | Record<string, never>> };
  reviewed: { nodes: Array<RawPullRequest | Record<string, never>> };
  issues: { nodes: Array<{ title: string; url: string; state: 'OPEN' | 'CLOSED'; createdAt: string }> };
}

export type ActivityKind = 'commit' | 'pr' | 'review' | 'issue';

export interface ActivityItem {
  kind: ActivityKind;
  title: string;
  /** Null when the repository is private: the link would 404 for visitors. */
  url: string | null;
  state: 'merged' | 'open' | 'closed' | null;
  date: string;
}

export interface RepoContribution {
  repo: string;
  url: string | null;
  isPrivate: boolean;
  description: string | null;
  language: string | null;
  commits: number;
  /** Branches that hold commits of the user's not already on an earlier branch, default branch first. */
  branches: string[];
  pullRequests: { merged: number; open: number; closed: number };
  reviews: number;
  issues: number;
  firstActive: string;
  lastActive: string;
  recent: ActivityItem[];
}

const RECENT_LIMIT = 5;

const lower = (state: string) => state.toLowerCase() as 'merged' | 'open' | 'closed';

const isPullRequest = (node: RawPullRequest | Record<string, never>): node is RawPullRequest => 'url' in node;

/**
 * Branches in the order that credits each commit once: the default branch first, then the branch
 * adding the most new commits. A branch cut from main carries main's commits and adds nothing, so it
 * is left out. Returns the kept branches and every commit, keyed by SHA.
 */
const creditBranches = (raw: RawRepoActivity) => {
  const candidates = [...(raw.defaultBranchRef ? [raw.defaultBranchRef] : []), ...raw.refs.nodes]
    .map((ref) => ({ name: ref.name, commits: ref.target?.history?.nodes ?? [] }))
    .filter((ref) => ref.commits.length);
  const defaultName = raw.defaultBranchRef?.name;
  const commits = new Map<string, RawCommit>();
  const kept: Array<{ name: string; commits: RawCommit[] }> = [];
  const remaining = [...candidates];
  while (remaining.length) {
    const fresh = (ref: (typeof remaining)[number]) => ref.commits.filter((c) => !commits.has(c.oid));
    const pick = remaining.find((ref) => ref.name === defaultName) ?? [...remaining].sort((a, b) => fresh(b).length - fresh(a).length)[0];
    remaining.splice(remaining.indexOf(pick), 1);
    const added = fresh(pick);
    if (!added.length || kept.some((k) => k.name === pick.name)) continue;
    for (const c of added) commits.set(c.oid, c);
    kept.push({ name: pick.name, commits: added });
  }
  return { kept, commits };
};

interface Working {
  entry: RepoContribution;
  shas: Set<string>;
  items: ActivityItem[];
  dates: string[];
}

const toWorking = (raw: RawRepoActivity): Working => {
  const link = (url: string) => (raw.isPrivate ? null : url);
  const { kept, commits } = creditBranches(raw);
  const authored = raw.authored.nodes.filter(isPullRequest);
  const reviewed = raw.reviewed.nodes.filter(isPullRequest);
  // Commit messages from a private repository are not published; its commits still count.
  const commitItems = raw.isPrivate
    ? []
    : Array.from(commits.values(), (c) => ({ kind: 'commit' as const, title: c.messageHeadline, url: `${raw.url}/commit/${c.oid}`, state: null, date: c.committedDate }));
  const items: ActivityItem[] = [
    ...commitItems,
    ...authored.map((pr) => ({ kind: 'pr' as const, title: pr.title, url: link(pr.url), state: lower(pr.state), date: pr.createdAt })),
    ...reviewed.map((pr) => ({
      kind: 'review' as const,
      title: pr.title,
      url: link(pr.url),
      state: lower(pr.state),
      date: (pr.reviews?.nodes ?? []).map((r) => r.submittedAt ?? pr.createdAt).sort().at(-1) ?? pr.createdAt,
    })),
    ...raw.issues.nodes.map((issue) => ({ kind: 'issue' as const, title: issue.title, url: link(issue.url), state: lower(issue.state), date: issue.createdAt })),
  ];
  const count = (state: RawPullRequest['state']) => authored.filter((pr) => pr.state === state).length;
  return {
    shas: new Set(commits.keys()),
    items,
    dates: [...Array.from(commits.values(), (c) => c.committedDate), ...items.map((i) => i.date)],
    entry: {
      repo: raw.nameWithOwner,
      url: link(raw.url),
      isPrivate: raw.isPrivate,
      description: raw.description?.trim() || null,
      language: raw.primaryLanguage?.name ?? null,
      commits: commits.size,
      branches: kept.map((k) => k.name),
      pullRequests: { merged: count('MERGED'), open: count('OPEN'), closed: count('CLOSED') },
      reviews: reviewed.length,
      issues: raw.issues.nodes.length,
      firstActive: '',
      lastActive: '',
      recent: [],
    },
  };
};

/** Folds a private copy of a repository into its public mirror, so the same work is not listed twice. */
const absorb = (target: Working, other: Working) => {
  const newBranches = other.entry.branches.filter((b) => !target.entry.branches.includes(b));
  const addsCommits = Array.from(other.shas).some((sha) => !target.shas.has(sha));
  for (const sha of other.shas) target.shas.add(sha);
  target.dates.push(...other.dates);
  const prs = target.entry.pullRequests;
  const otherPrs = other.entry.pullRequests;
  target.entry.pullRequests = { merged: prs.merged + otherPrs.merged, open: prs.open + otherPrs.open, closed: prs.closed + otherPrs.closed };
  target.entry.reviews += other.entry.reviews;
  target.entry.issues += other.entry.issues;
  if (addsCommits) target.entry.branches.push(...newBranches);
  target.items.push(...other.items.filter((i) => i.kind !== 'commit'));
};

const repoName = (nameWithOwner: string) => nameWithOwner.split('/')[1].toLowerCase();

/**
 * Per-repository summary of the user's work in repositories they do not own: commits on any branch,
 * pull requests opened, pull requests reviewed and issues. Repositories with no activity are dropped,
 * and a repository that shares commits with a same-named one (a mirror) is merged into it, public first.
 */
export const toRepoContributions = (raws: RawRepoActivity[], login: string): RepoContribution[] => {
  const merged: Working[] = [];
  const ordered = raws
    .filter((raw) => raw.nameWithOwner.split('/')[0].toLowerCase() !== login.toLowerCase())
    .sort((a, b) => Number(a.isPrivate) - Number(b.isPrivate));
  for (const raw of ordered) {
    const working = toWorking(raw);
    if (!working.dates.length) continue;
    const mirror = merged.find(
      (m) => repoName(m.entry.repo) === repoName(raw.nameWithOwner) && Array.from(working.shas).some((sha) => m.shas.has(sha)),
    );
    if (mirror) absorb(mirror, working);
    else merged.push(working);
  }
  return merged
    .map(({ entry, shas, items, dates: unsorted }) => {
      const dates = [...unsorted].sort();
      return {
        ...entry,
        commits: shas.size,
        firstActive: dates[0],
        lastActive: dates[dates.length - 1],
        recent: items.sort((a, b) => b.date.localeCompare(a.date)).slice(0, RECENT_LIMIT),
      };
    })
    .sort((a, b) => b.lastActive.localeCompare(a.lastActive));
};

/**
 * The form kept in contribution-sources.json for the next sync: only the branches that credit a
 * commit, and no commit messages or description from private repositories, because the file is
 * committed to a public repository.
 */
export const toCachedSource = (raw: RawRepoActivity): RawRepoActivity => {
  const { kept } = creditBranches(raw);
  const branch = (b: { name: string; commits: RawCommit[] }): RawBranch => ({
    name: b.name,
    target: { history: { nodes: b.commits.map((c) => (raw.isPrivate ? { ...c, messageHeadline: '' } : c)) } },
  });
  const defaultName = raw.defaultBranchRef?.name;
  const keptDefault = kept.find((b) => b.name === defaultName);
  return {
    ...raw,
    description: raw.isPrivate ? null : raw.description,
    defaultBranchRef: defaultName ? (keptDefault ? branch(keptDefault) : { name: defaultName, target: null }) : null,
    refs: { nodes: kept.filter((b) => b.name !== defaultName).map(branch) },
    authored: { nodes: raw.authored.nodes.filter(isPullRequest) },
    reviewed: { nodes: raw.reviewed.nodes.filter(isPullRequest) },
  };
};
