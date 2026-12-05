import { CircleDot, ExternalLink, GitBranch, GitCommitHorizontal, GitMerge, GitPullRequest, GitPullRequestClosed, Lock, MessageSquareCode } from 'lucide-react';
import { work } from '@/data/work';
import { OrgLogo } from '@/components/shared/OrgLogo';
import { formatDuration, formatRange } from '@/lib/dates';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { cn } from '@/lib/utils';
import { languageShares, repoContributions, type RepoContribution } from './githubData';

const Panel = ({ title, meta, children, className }: { title: string; meta?: string; children: React.ReactNode; className?: string }) => (
  <section aria-label={title} className={cn('rounded-lg border border-border bg-surface p-4', className)}>
    <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
      <h3 className="meta-label">{title}</h3>
      {meta && <span className="whitespace-nowrap font-mono text-xs tabular-nums text-secondary-text">{meta}</span>}
    </div>
    {children}
  </section>
);

type Activity = RepoContribution['recent'][number];

const ICON_TONE: Record<NonNullable<Activity['state']>, string> = { merged: 'text-accent', open: 'text-success', closed: 'text-muted-text' };

const activityIcon = (item: Activity) => {
  if (item.kind === 'commit') return GitCommitHorizontal;
  if (item.kind === 'review') return MessageSquareCode;
  if (item.kind === 'issue') return CircleDot;
  if (item.state === 'merged') return GitMerge;
  return item.state === 'closed' ? GitPullRequestClosed : GitPullRequest;
};

const KIND_LABEL: Record<Activity['kind'], string> = { commit: 'Commit', pr: 'Pull request', review: 'Reviewed', issue: 'Issue' };

const shortDate = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const monthYear = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });

const plural = (count: number, word: string, many = `${word}s`) => `${count} ${count === 1 ? word : many}`;

/** "29 commits · 2 PRs merged · 1 open · 1 review", with zero counts left out. */
const repoStats = (repo: RepoContribution) =>
  [
    repo.commits > 0 && plural(repo.commits, 'commit'),
    repo.pullRequests.merged > 0 && `${plural(repo.pullRequests.merged, 'PR')} merged`,
    repo.pullRequests.open > 0 && `${plural(repo.pullRequests.open, 'PR')} open`,
    repo.pullRequests.closed > 0 && `${plural(repo.pullRequests.closed, 'PR')} closed`,
    repo.reviews > 0 && plural(repo.reviews, 'review'),
    repo.issues > 0 && plural(repo.issues, 'issue'),
  ].filter(Boolean) as string[];

const RECENT_SHOWN = 3;

const ActivityRow = ({ item }: { item: Activity }) => {
  const Icon = activityIcon(item);
  const tone = item.state ? ICON_TONE[item.state] : 'text-secondary-text';
  return (
    <li className="grid grid-cols-[16px_1fr_auto] items-start gap-2.5 py-1.5">
      <Icon className={cn('mt-0.5 h-4 w-4', tone)} aria-label={KIND_LABEL[item.kind]} />
      {item.url ? (
        <a href={item.url} target="_blank" rel="noopener noreferrer" className="min-w-0 truncate text-sm text-primary-text hover:text-accent">
          {item.title}
        </a>
      ) : (
        <span className="min-w-0 truncate text-sm text-primary-text">{item.title}</span>
      )}
      <time dateTime={item.date} className="font-mono text-[11px] tabular-nums text-muted-text">
        {shortDate(item.date)}
      </time>
    </li>
  );
};

const RepoCard = ({ repo, index }: { repo: RepoContribution; index: number }) => {
  const reducedMotion = useReducedMotion();
  const animate = !reducedMotion && index < 8;
  const [owner, name] = repo.repo.split('/');
  const stats = repoStats(repo);
  const span = monthYear(repo.firstActive) === monthYear(repo.lastActive) ? monthYear(repo.lastActive) : `${monthYear(repo.firstActive)} – ${monthYear(repo.lastActive)}`;
  const title = (
    <span>
      <span className="text-secondary-text">{owner}/</span>
      <span className="font-semibold">{name}</span>
    </span>
  );
  return (
    <li
      aria-label={repo.repo}
      className={cn('flex flex-col gap-2 rounded-md border border-border bg-surface-raised/40 p-3', animate && 'rise-in')}
      style={animate ? { animationDelay: `${index * 40}ms` } : undefined}
    >
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h4 className="min-w-0 break-all font-mono text-[13px] text-primary-text">
          {repo.url ? (
            <a href={repo.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-baseline gap-1 hover:text-accent">
              {title}
              <ExternalLink className="h-3 w-3 shrink-0 self-center" aria-hidden="true" />
            </a>
          ) : (
            title
          )}
        </h4>
        {repo.isPrivate && (
          <span className="inline-flex items-center gap-1 rounded-sm border border-border px-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-muted-text">
            <Lock className="h-3 w-3" aria-hidden="true" /> Private
          </span>
        )}
        <span className="ml-auto font-mono text-[11px] tabular-nums text-muted-text">{span}</span>
      </div>
      {repo.description && <p className="line-clamp-2 text-sm text-secondary-text">{repo.description}</p>}
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs tabular-nums text-secondary-text">
        {stats.map((stat, i) => (
          <span key={stat} className="inline-flex items-center gap-2">
            {i > 0 && <span aria-hidden="true" className="text-muted-text">·</span>}
            {stat}
          </span>
        ))}
        {repo.language && (
          <span className="inline-flex items-center gap-2 text-muted-text">
            <span aria-hidden="true">·</span>
            {repo.language}
          </span>
        )}
      </p>
      {repo.branches.length > 0 && (
        <p className="flex min-w-0 items-center gap-1.5 font-mono text-[11px] text-muted-text">
          <GitBranch className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span className="sr-only">Branches:</span>
          <span className="truncate">{repo.branches.join(', ')}</span>
        </p>
      )}
      {repo.recent.length > 0 && (
        <ul className="border-t border-border/70 pt-1" aria-label={`Recent work in ${repo.repo}`}>
          {repo.recent.slice(0, RECENT_SHOWN).map((item) => (
            <ActivityRow key={`${item.kind}-${item.url ?? item.title}-${item.date}`} item={item} />
          ))}
        </ul>
      )}
    </li>
  );
};

/** Commits, pull requests, reviews and issues in other people's repositories, one card per repository. Hidden when there are none. */
export const ExternalContributions = () => {
  if (!repoContributions.length) return null;
  const commits = repoContributions.reduce((sum, r) => sum + r.commits, 0);
  const prs = repoContributions.reduce((sum, r) => sum + r.pullRequests.merged + r.pullRequests.open + r.pullRequests.closed, 0);
  const meta = [plural(repoContributions.length, 'repository', 'repositories'), commits > 0 && plural(commits, 'commit'), prs > 0 && plural(prs, 'PR')]
    .filter(Boolean)
    .join(' · ');
  return (
    <Panel title="Contributions to other repositories" meta={meta}>
      <ul
        tabIndex={0}
        aria-label="Repositories"
        className="-mr-2 flex max-h-[560px] flex-col gap-3 overflow-y-auto pr-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {repoContributions.map((repo, i) => (
          <RepoCard key={repo.repo} repo={repo} index={i} />
        ))}
      </ul>
    </Panel>
  );
};

const swecha = work.find((w) => w.id === 'swecha-telangana');

export const CommunityCard = () =>
  swecha ? (
    <Panel title="Community">
      <div className="flex items-start gap-3">
        <OrgLogo slug={swecha.orgSlug} size={44} />
        <div className="min-w-0">
          <p className="text-base font-semibold text-primary-text">{swecha.organization}</p>
          <p className="text-sm text-secondary-text">{swecha.role}</p>
          <p className="font-mono text-xs tabular-nums text-muted-text">
            {formatRange(swecha.start, swecha.end)} · {formatDuration(swecha.start, swecha.end)}
          </p>
        </div>
      </div>
      <ul className="mt-3 flex flex-col gap-1.5 border-t border-border pt-3">
        {swecha.bullets.map((bullet) => (
          <li key={bullet} className="relative pl-4 text-sm leading-relaxed text-secondary-text">
            <span aria-hidden="true" className="absolute left-0 top-[0.6em] h-1.5 w-1.5 rounded-full bg-accent/70" />
            {bullet}
          </li>
        ))}
      </ul>
    </Panel>
  ) : null;

/** Accent at stepped strengths, so the bar stays within the one-accent rule. */
const shade = (index: number) => `color-mix(in srgb, var(--color-accent) ${Math.max(20, 100 - index * 14)}%, var(--color-surface-raised))`;

export const LanguageBar = () => {
  if (!languageShares.length) return null;
  return (
    <Panel title="Languages" meta="owned repositories">
      <div className="flex h-3 overflow-hidden rounded-full" role="img" aria-label={languageShares.map((l) => `${l.name} ${l.percent}%`).join(', ')}>
        {languageShares.map((l, i) => (
          <span key={l.name} style={{ width: `${l.percent}%`, background: shade(i) }} title={`${l.name} ${l.percent}%`} />
        ))}
      </div>
      <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5">
        {languageShares.map((l, i) => (
          <li key={l.name} className="flex items-center gap-2 text-sm text-secondary-text">
            <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: shade(i) }} />
            <span className="truncate">{l.name}</span>
            <span className="ml-auto font-mono text-xs tabular-nums text-muted-text">{l.percent}%</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
};
