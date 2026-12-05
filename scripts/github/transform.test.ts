import { describe, it, expect } from 'vitest';
import { toCachedSource, toCalendar, toLanguageShare, toRepoContributions, toRepositories, type RawRepo, type RawRepoActivity } from './transform';
import { renderReadme } from './readme';

const repo = (overrides: Partial<RawRepo>): RawRepo => ({
  name: 'repo',
  html_url: 'https://github.com/me/repo',
  description: null,
  fork: false,
  archived: false,
  stargazers_count: 0,
  language: 'Python',
  pushed_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
  owner: { login: 'me' },
  ...overrides,
});

describe('sync transforms', () => {
  it('keeps only owned, non-fork repositories, newest first', () => {
    const repos = toRepositories(
      [
        repo({ name: 'old', pushed_at: '2025-01-01T00:00:00Z' }),
        repo({ name: 'forked', fork: true }),
        repo({ name: 'theirs', owner: { login: 'someone' } }),
        repo({ name: 'new', pushed_at: '2026-05-01T00:00:00Z' }),
      ],
      'me',
    );
    expect(repos.map((r) => r.id)).toEqual(['new', 'old']);
  });

  it('maps calendar quartiles to five levels', () => {
    const { weeks, total } = toCalendar({
      totalContributions: 5,
      weeks: [{ contributionDays: [{ date: '2026-01-01', contributionCount: 5, contributionLevel: 'FOURTH_QUARTILE' }, { date: '2026-01-02', contributionCount: 0, contributionLevel: 'NONE' }] }],
    });
    expect(total).toBe(5);
    expect(weeks[0].days.map((d) => d.level)).toEqual([4, 0]);
  });

  it('computes language shares and groups the long tail', () => {
    const shares = toLanguageShare([{ Python: 600, TypeScript: 300 }, { Python: 100, Shell: 10 }], 2);
    expect(shares.map((s) => s.name)).toEqual(['Python', 'TypeScript', 'Other']);
    expect(shares[0].percent).toBeCloseTo(69.3, 1);
    expect(toLanguageShare([])).toEqual([]);
  });
});

const commit = (oid: string, date: string, title = `change ${oid}`) => ({ oid, committedDate: date, messageHeadline: title });

const activity = (nameWithOwner: string, overrides: Partial<RawRepoActivity> = {}): RawRepoActivity => ({
  nameWithOwner,
  url: `https://github.com/${nameWithOwner}`,
  isPrivate: false,
  description: 'A repo',
  primaryLanguage: { name: 'Python' },
  defaultBranchRef: { name: 'main', target: null },
  refs: { nodes: [] },
  authored: { nodes: [] },
  reviewed: { nodes: [] },
  issues: { nodes: [] },
  ...overrides,
});

const pr = (title: string, state: 'OPEN' | 'CLOSED' | 'MERGED', reviewedAt?: string) => ({
  title,
  url: `https://github.com/x/${title}`,
  state,
  createdAt: '2026-03-01T00:00:00Z',
  ...(reviewedAt ? { reviews: { nodes: [{ submittedAt: reviewedAt }] } } : {}),
});

describe('repository contributions', () => {
  it('counts commits across branches once and lists the branches, default first', () => {
    const [repo] = toRepoContributions(
      [
        activity('team/app', {
          refs: {
            nodes: [
              { name: 'feature', target: { history: { nodes: [commit('a', '2026-01-01T00:00:00Z'), commit('b', '2026-01-05T00:00:00Z')] } } },
              { name: 'main', target: { history: { nodes: [commit('a', '2026-01-01T00:00:00Z')] } } },
              { name: 'untouched', target: { history: { nodes: [] } } },
            ],
          },
        }),
      ],
      'me',
    );
    expect(repo.commits).toBe(2);
    expect(repo.branches).toEqual(['main', 'feature']);
    expect(repo.firstActive).toBe('2026-01-01T00:00:00Z');
    expect(repo.lastActive).toBe('2026-01-05T00:00:00Z');
    expect(repo.recent[0]).toMatchObject({ kind: 'commit', title: 'change b', url: 'https://github.com/team/app/commit/b' });
  });

  it('leaves out branches that only carry commits already credited to another branch', () => {
    const shared = [commit('a', '2026-01-01T00:00:00Z'), commit('b', '2026-01-02T00:00:00Z')];
    const raw = activity('team/app', {
      defaultBranchRef: { name: 'main', target: { history: { nodes: shared } } },
      refs: {
        nodes: [
          { name: 'chore/cut-from-main', target: { history: { nodes: shared } } },
          { name: 'feature', target: { history: { nodes: [...shared, commit('c', '2026-01-03T00:00:00Z')] } } },
        ],
      },
    });
    const [repo] = toRepoContributions([raw], 'me');
    expect(repo.branches).toEqual(['main', 'feature']);
    expect(repo.commits).toBe(3);
    const cached = toCachedSource(raw);
    expect(cached.refs.nodes.map((r) => r.name)).toEqual(['feature']);
    expect(cached.refs.nodes[0].target?.history?.nodes.map((c) => c.oid)).toEqual(['c']);
    expect(toRepoContributions([cached], 'me')[0]).toMatchObject({ commits: 3, branches: ['main', 'feature'] });
  });

  it('separates authored and reviewed pull requests and drops repositories without activity', () => {
    const result = toRepoContributions(
      [
        activity('team/app', {
          authored: { nodes: [pr('mine-merged', 'MERGED'), pr('mine-open', 'OPEN'), {}] },
          reviewed: { nodes: [pr('theirs', 'MERGED', '2026-03-09T00:00:00Z')] },
          issues: { nodes: [{ title: 'bug', url: 'https://github.com/team/app/issues/1', state: 'OPEN', createdAt: '2026-02-01T00:00:00Z' }] },
        }),
        activity('team/idle'),
        activity('me/own', { authored: { nodes: [pr('self', 'MERGED')] } }),
      ],
      'me',
    );
    expect(result.map((r) => r.repo)).toEqual(['team/app']);
    expect(result[0].pullRequests).toEqual({ merged: 1, open: 1, closed: 0 });
    expect(result[0].reviews).toBe(1);
    expect(result[0].issues).toBe(1);
    expect(result[0].recent.map((i) => i.kind)).toEqual(['review', 'pr', 'pr', 'issue']);
  });

  it('hides links and commit messages for private repositories and merges them into a public mirror', () => {
    const shared = { nodes: [{ name: 'main', target: { history: { nodes: [commit('a', '2026-04-01T00:00:00Z', 'feat: shared')] } } }] };
    const privateCopy = activity('org/Studentkare', { isPrivate: true, refs: shared, authored: { nodes: [pr('monitoring', 'MERGED')] } });
    const result = toRepoContributions([privateCopy, activity('fork/Studentkare', { refs: shared })], 'me');
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ repo: 'fork/Studentkare', isPrivate: false, commits: 1, pullRequests: { merged: 1, open: 0, closed: 0 } });
    expect(result[0].recent.find((i) => i.kind === 'pr')?.url).toBeNull();

    const [alone] = toRepoContributions([privateCopy], 'me');
    expect(alone.url).toBeNull();
    expect(alone.commits).toBe(1);
    expect(alone.recent.some((i) => i.kind === 'commit')).toBe(false);
    expect(toCachedSource(privateCopy).defaultBranchRef?.target?.history?.nodes[0].messageHeadline).toBe('');
  });
});

describe('README rendering', () => {
  it('sanitizes HTML and resolves relative links and images', async () => {
    const html = await renderReadme(
      '# Title\n\n<script>alert(1)</script>\n\n[docs](docs/setup.md) ![shot](./img/a.png) [site](https://example.com)',
      'https://github.com/me/repo',
      'main',
    );
    expect(html).not.toContain('<script');
    expect(html).toContain('href="https://github.com/me/repo/blob/main/docs/setup.md"');
    expect(html).toContain('src="https://raw.githubusercontent.com/me/repo/main/img/a.png"');
    expect(html).toMatch(/href="https:\/\/example\.com"[^>]*target="_blank"/);
  });
});
