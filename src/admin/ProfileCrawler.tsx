import { useCallback, useEffect, useRef, useState } from 'react';
import { ExternalLink, RefreshCw } from 'lucide-react';
import type { CodeChefStats, CodeforcesStats, LeetCodeStats } from '@/applications/dsa/types';
import { Button } from '@/components/shared/Button';
import { cn } from '@/lib/utils';
import type { GitHubClient } from './github';
import { Panel } from './ui';
import { describeError } from './useRepoFile';

const POLL_MS = 10_000;
const GIVE_UP_MS = 8 * 60_000;

type PlatformKey = 'leetcode' | 'codeforces' | 'codechef';

interface PublishedStats {
  platforms: { leetcode?: LeetCodeStats; codeforces?: CodeforcesStats; codechef?: CodeChefStats };
  last_synced: string | null;
  attempted_at?: string;
  results?: Partial<Record<PlatformKey, { ok: boolean; message?: string }>>;
}

type CrawlState = { kind: 'idle' | 'running' | 'done' | 'timeout' } | { kind: 'error'; message: string };

const PLATFORMS: Array<{ key: PlatformKey; label: string }> = [
  { key: 'leetcode', label: 'LeetCode' },
  { key: 'codeforces', label: 'Codeforces' },
  { key: 'codechef', label: 'CodeChef' },
];

/** The results file is published with the site, so reading it needs no token. */
const fetchPublished = async (): Promise<PublishedStats | null> => {
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}dsa-stats.json?t=${Date.now()}`, { cache: 'no-store' });
    return res.ok ? ((await res.json()) as PublishedStats) : null;
  } catch {
    return null;
  }
};

const attemptOf = (stats: PublishedStats | null) => stats?.attempted_at ?? stats?.last_synced ?? '';

const contestsOf = (stats: PublishedStats, key: PlatformKey) =>
  key === 'leetcode' ? stats.platforms.leetcode?.contest?.attended : key === 'codeforces' ? stats.platforms.codeforces?.contests : undefined;

const ratingOf = (stats: PublishedStats, key: PlatformKey) =>
  key === 'leetcode' ? stats.platforms.leetcode?.contest?.rating : stats.platforms[key]?.rating;

const solvedOf = (stats: PublishedStats, key: PlatformKey) => (key === 'leetcode' ? stats.platforms.leetcode?.solved.total : stats.platforms[key]?.solved);

const formatTime = (iso: string) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const ResultsTable = ({ stats }: { stats: PublishedStats }) => (
  <div className="overflow-x-auto">
    <table aria-label="Published scores" className="w-full border-collapse text-left text-sm">
      <thead>
        <tr className="border-b border-border font-mono text-[11px] uppercase tracking-[0.06em] text-muted-text">
          {['Platform', 'Solved', 'Rating', 'Contests', 'Last crawl'].map((heading) => (
            <th key={heading} scope="col" className="py-2 pr-4 font-normal">
              {heading}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {PLATFORMS.filter(({ key }) => stats.platforms[key] || stats.results?.[key]).map(({ key, label }) => {
          const result = stats.results?.[key];
          return (
            <tr key={key} className="border-b border-border/60">
              <th scope="row" className="py-2 pr-4 font-medium text-primary-text">
                {label}
              </th>
              {[solvedOf(stats, key), ratingOf(stats, key), contestsOf(stats, key)].map((value, i) => (
                <td key={i} className="py-2 pr-4 font-mono tabular-nums text-secondary-text">
                  {value ?? '-'}
                </td>
              ))}
              <td className={cn('py-2 pr-4', result && !result.ok ? 'text-error' : 'text-secondary-text')}>
                {!result ? 'Not recorded' : result.ok ? 'Updated' : `Failed, old numbers kept: ${result.message ?? 'unknown error'}`}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);

/**
 * Asks GitHub Actions to crawl the coding profiles, then waits for the new results to be published.
 * The crawl cannot run here: LeetCode and CodeChef refuse requests from other sites' pages.
 */
export const ProfileCrawler = ({ client, hasUnsavedHandles }: { client: GitHubClient; hasUnsavedHandles: boolean }) => {
  const [stats, setStats] = useState<PublishedStats | null>(null);
  const [state, setState] = useState<CrawlState>({ kind: 'idle' });
  const timer = useRef<number>();
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    void fetchPublished().then((published) => mounted.current && setStats(published));
    return () => {
      mounted.current = false;
      window.clearTimeout(timer.current);
    };
  }, []);

  const waitForResults = useCallback((previousAttempt: string, deadline: number) => {
    timer.current = window.setTimeout(async () => {
      const published = await fetchPublished();
      if (!mounted.current) return;
      if (published && attemptOf(published) !== previousAttempt) {
        setStats(published);
        setState({ kind: 'done' });
      } else if (Date.now() > deadline) setState({ kind: 'timeout' });
      else waitForResults(previousAttempt, deadline);
    }, POLL_MS);
  }, []);

  const reload = async () => {
    setState({ kind: 'running' });
    try {
      const before = await fetchPublished();
      await client.requestProfileCrawl();
      if (mounted.current) waitForResults(attemptOf(before), Date.now() + GIVE_UP_MS);
    } catch (error) {
      if (mounted.current) setState({ kind: 'error', message: describeError(error) });
    }
  };

  const running = state.kind === 'running';
  const failed = PLATFORMS.filter(({ key }) => stats?.results?.[key]?.ok === false).map(({ label }) => label);

  return (
    <Panel
      title="Coding profile scores"
      actions={
        <Button size="sm" variant="primary" onClick={reload} disabled={running || hasUnsavedHandles}>
          <RefreshCw className={cn('h-4 w-4', running && 'motion-safe:animate-spin')} aria-hidden="true" /> {running ? 'Reloading' : 'Reload scores'}
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="text-sm text-secondary-text">
          {hasUnsavedHandles
            ? 'Save or discard the handle changes above before reloading.'
            : 'Reads the saved profiles again and republishes the site. It usually takes two to three minutes.'}
        </p>
        <div role="status" className="text-sm empty:hidden">
          {running && <p className="text-primary-text">Crawl requested. Waiting for the new scores to be published; you can leave this page.</p>}
          {state.kind === 'done' && (
            <p className={failed.length ? 'text-warning' : 'text-success'}>{failed.length ? `Finished, but ${failed.join(' and ')} could not be read.` : 'Scores updated.'}</p>
          )}
        </div>
        {state.kind === 'error' && (
          <p role="alert" className="text-sm text-error">
            {state.message}
          </p>
        )}
        {state.kind === 'timeout' && (
          <p role="alert" className="text-sm text-error">
            No new scores were published in eight minutes. Check the run on GitHub.
          </p>
        )}
        {stats ? <ResultsTable stats={stats} /> : <p className="text-sm text-muted-text">No published scores found.</p>}
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-muted-text">
          {stats?.last_synced && <span>Scores from {formatTime(stats.last_synced)}</span>}
          <a href={client.actionsUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-accent hover:underline">
            Runs on GitHub <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </p>
      </div>
    </Panel>
  );
};
