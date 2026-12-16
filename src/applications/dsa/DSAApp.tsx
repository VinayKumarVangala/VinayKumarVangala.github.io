import { ExternalLink, Star } from 'lucide-react';
import { siCodechef, siCodeforces, siLeetcode, type SimpleIcon } from 'simple-icons';
import stats from '@/generated/dsa-stats.json';
import { CountUp } from '@/components/effects/CountUp';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { useLiveCodeforces } from './useLiveCodeforces';
import type { CodeChefStats, CodeforcesStats, LeetCodeStats } from './types';

const platforms = (stats as { platforms: { leetcode?: LeetCodeStats; codeforces?: CodeforcesStats; codechef?: CodeChefStats } }).platforms;
const syncedOn = (stats as { last_synced: string | null }).last_synced;

const formatNumber = (n: number) => n.toLocaleString('en-IN');
const formatSyncTime = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const PlatformLogo = ({ icon }: { icon: SimpleIcon }) => (
  <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface-raised">
    <svg viewBox="0 0 24 24" width={20} height={20} aria-hidden="true" className="fill-current text-primary-text">
      <path d={icon.path} />
    </svg>
  </span>
);

const Stat = ({ label, value, sub }: { label: string; value: string | number; sub?: string }) => (
  <div className="rounded-md border border-border bg-background px-3 py-2">
    <dt className="meta-label">{label}</dt>
    <dd className="font-mono text-lg tabular-nums text-primary-text">
      {value}
      {sub && <span className="ml-1 text-xs text-muted-text">{sub}</span>}
    </dd>
  </div>
);

const Card = ({
  icon,
  name,
  handle,
  url,
  badge,
  children,
}: {
  icon: SimpleIcon;
  name: string;
  handle: string;
  url: string;
  badge?: React.ReactNode;
  children: React.ReactNode;
}) => (
  <section aria-label={name} className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-5">
    <header className="flex items-center gap-3">
      <PlatformLogo icon={icon} />
      <div className="min-w-0 flex-1">
        <h3 className="card-title text-primary-text">{name}</h3>
        <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-mono text-xs text-secondary-text hover:text-accent">
          @{handle}
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>
      {badge}
    </header>
    {children}
  </section>
);

const DIFFICULTY = [
  { key: 'easy', label: 'Easy', color: 'var(--color-success)' },
  { key: 'medium', label: 'Medium', color: 'var(--color-warning)' },
  { key: 'hard', label: 'Hard', color: 'var(--color-error)' },
] as const;

const LeetCodeCard = ({ data }: { data: LeetCodeStats }) => (
  <Card icon={siLeetcode} name="LeetCode" handle={data.handle} url={data.url}>
    <p className="font-mono text-3xl tabular-nums text-primary-text">
      {data.solved.total}
      <span className="text-base text-muted-text"> / {formatNumber(data.available.total)} solved</span>
    </p>
    <ul className="flex flex-col gap-2" aria-label="Solved by difficulty">
      {DIFFICULTY.map(({ key, label, color }) => {
        const solved = data.solved[key];
        const total = data.available[key] || 1;
        return (
          <li key={key} className="grid grid-cols-[64px_1fr_92px] items-center gap-3 text-sm">
            <span className="text-secondary-text">{label}</span>
            <span className="h-2 overflow-hidden rounded-full bg-surface-raised" aria-hidden="true">
              <span className="block h-full rounded-full" style={{ width: `${Math.max(2, (solved / total) * 100)}%`, background: color }} />
            </span>
            <span className="text-right font-mono text-xs tabular-nums text-secondary-text">
              {solved} / {formatNumber(data.available[key])}
            </span>
          </li>
        );
      })}
    </ul>
    {data.contest && (
      <dl className="grid grid-cols-2 gap-2">
        <Stat label="Contest rating" value={data.contest.rating} />
        <Stat label="Top" value={`${data.contest.topPercentage}%`} />
        <Stat label="Contests" value={data.contest.attended} />
        <Stat label="Global rank" value={`#${formatNumber(data.contest.globalRanking)}`} />
      </dl>
    )}
  </Card>
);

const CodeforcesCard = ({ data, live }: { data: CodeforcesStats; live: boolean }) => (
  <Card
    icon={siCodeforces}
    name="Codeforces"
    handle={data.handle}
    url={data.url}
    badge={
      live ? (
        <span className="flex items-center gap-1.5 font-mono text-[11px] text-success" title="Fetched from Codeforces just now">
          <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" /> live
        </span>
      ) : undefined
    }
  >
    <p className="font-mono text-3xl tabular-nums text-primary-text">
      {data.rating ?? 'Unrated'}
      {data.rank && <span className="ml-2 text-base capitalize text-muted-text">{data.rank}</span>}
    </p>
    <dl className="grid grid-cols-2 gap-2">
      <Stat label="Max rating" value={data.maxRating ?? '-'} sub={data.maxRank ?? undefined} />
      <Stat label="Solved" value={data.solved} />
      <Stat label="Contests" value={data.contests} />
    </dl>
  </Card>
);

const CodeChefCard = ({ data }: { data: CodeChefStats }) => (
  <Card icon={siCodechef} name="CodeChef" handle={data.handle} url={data.url}>
    <p className="flex items-baseline gap-3 font-mono text-3xl tabular-nums text-primary-text">
      {data.rating ?? 'Unrated'}
      {data.stars !== null && (
        <span className="flex items-center gap-0.5 text-base text-warning" aria-label={`${data.stars} star`}>
          {Array.from({ length: data.stars }, (_, i) => (
            <Star key={i} className="h-4 w-4 fill-current" aria-hidden="true" />
          ))}
        </span>
      )}
    </p>
    <dl className="grid grid-cols-2 gap-2">
      <Stat label="Highest rating" value={data.highestRating ?? '-'} />
      <Stat label="Solved" value={data.solved ?? '-'} />
    </dl>
  </Card>
);

export const DSAApp = () => {
  const reducedMotion = useReducedMotion();
  const live = useLiveCodeforces(platforms.codeforces);
  const codeforces = live.stats ?? platforms.codeforces;
  const totalSolved = (platforms.leetcode?.solved.total ?? 0) + (codeforces?.solved ?? 0) + (platforms.codechef?.solved ?? 0);
  const any = platforms.leetcode || codeforces || platforms.codechef;

  if (!any) {
    return <p className="p-10 text-center text-sm text-muted-text">Problem-solving stats will appear after the next build.</p>;
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-5 p-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="section-title text-primary-text">Problem solving</h2>
          {syncedOn && <p className="font-mono text-xs text-muted-text">updated {formatSyncTime(syncedOn)}</p>}
        </div>
        <p className="flex items-baseline gap-2">
          <CountUp to={totalSolved} instant={reducedMotion} className="font-mono text-3xl tabular-nums text-accent" />
          <span className="meta-label">problems solved across platforms</span>
        </p>
      </header>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {platforms.leetcode && <LeetCodeCard data={platforms.leetcode} />}
        {codeforces && <CodeforcesCard data={codeforces} live={Boolean(live.stats)} />}
        {platforms.codechef && <CodeChefCard data={platforms.codechef} />}
      </div>
    </div>
  );
};
