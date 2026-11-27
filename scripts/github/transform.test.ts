import { describe, it, expect } from 'vitest';
import { toCalendar, toExternalContributions, toLanguageShare, toMonthlyCommits, toRepositories, type RawRepo } from './transform';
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

  it('keeps external PRs and issues only, marks merged PRs, drops duplicates', () => {
    const item = (repoPath: string, extra: object = {}) => ({
      html_url: `https://github.com/${repoPath}/pull/1`,
      title: 'Fix',
      state: 'closed' as const,
      created_at: '2026-02-01T00:00:00Z',
      repository_url: `https://api.github.com/repos/${repoPath}`,
      ...extra,
    });
    const result = toExternalContributions(
      [
        item('org/project', { pull_request: { merged_at: '2026-02-02T00:00:00Z' } }),
        item('org/project', { pull_request: { merged_at: '2026-02-02T00:00:00Z' } }),
        item('me/own', { pull_request: { merged_at: null } }),
        { ...item('org/other'), html_url: 'https://github.com/org/other/issues/3', state: 'open' as const },
      ],
      'me',
    );
    expect(result).toHaveLength(2);
    expect(result.find((c) => c.repo === 'org/project')).toMatchObject({ kind: 'pr', state: 'merged' });
    expect(result.find((c) => c.repo === 'org/other')).toMatchObject({ kind: 'issue', state: 'open' });
  });

  it('computes language shares and groups the long tail', () => {
    const shares = toLanguageShare([{ Python: 600, TypeScript: 300 }, { Python: 100, Shell: 10 }], 2);
    expect(shares.map((s) => s.name)).toEqual(['Python', 'TypeScript', 'Other']);
    expect(shares[0].percent).toBeCloseTo(69.3, 1);
    expect(toLanguageShare([])).toEqual([]);
  });

  it('buckets commits into the last twelve months', () => {
    const months = toMonthlyCommits(
      [
        { occurredAt: '2026-11-03T00:00:00Z', commitCount: 4 },
        { occurredAt: '2026-11-20T00:00:00Z', commitCount: 1 },
        { occurredAt: '2025-01-01T00:00:00Z', commitCount: 9 },
      ],
      new Date('2026-11-27T00:00:00Z'),
    );
    expect(months).toHaveLength(12);
    expect(months[0].month).toBe('2025-12');
    expect(months[11]).toEqual({ month: '2026-11', commits: 5 });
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
