import { CircleDot, GitMerge, GitPullRequest, GitPullRequestClosed } from 'lucide-react';
import { work } from '@/data/work';
import { OrgLogo } from '@/components/shared/OrgLogo';
import { formatDuration, formatRange } from '@/lib/dates';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { cn } from '@/lib/utils';
import { commitRhythm, externalContributions, languageShares, type ExternalContribution } from './githubData';

const Panel = ({ title, meta, children, className }: { title: string; meta?: string; children: React.ReactNode; className?: string }) => (
  <section aria-label={title} className={cn('rounded-lg border border-border bg-surface p-4', className)}>
    <div className="mb-3 flex items-baseline justify-between gap-3">
      <h3 className="meta-label">{title}</h3>
      {meta && <span className="font-mono text-xs tabular-nums text-secondary-text">{meta}</span>}
    </div>
    {children}
  </section>
);

const STATE_STYLE: Record<ExternalContribution['state'], string> = {
  merged: 'border-accent/60 text-accent',
  open: 'border-success/60 text-success',
  closed: 'border-border text-muted-text',
};

const ICON_TONE: Record<ExternalContribution['state'], string> = { merged: 'text-accent', open: 'text-success', closed: 'text-muted-text' };

const kindIcon = (item: ExternalContribution) => {
  if (item.kind === 'issue') return CircleDot;
  if (item.state === 'merged') return GitMerge;
  return item.state === 'closed' ? GitPullRequestClosed : GitPullRequest;
};

/** PRs and issues in other people's repositories. Hidden when there are none. */
export const ExternalContributions = () => {
  const reducedMotion = useReducedMotion();
  if (!externalContributions.length) return null;
  const merged = externalContributions.filter((c) => c.state === 'merged').length;
  return (
    <Panel title="Contributions to other repositories" meta={merged ? `${merged} merged` : undefined}>
      <ul className="flex flex-col divide-y divide-border/70">
        {externalContributions.map((item, i) => {
          const Icon = kindIcon(item);
          return (
            <li
              key={item.url}
              className={cn('grid grid-cols-[20px_1fr_auto] items-start gap-3 py-2.5', !reducedMotion && i < 8 && 'rise-in')}
              style={!reducedMotion && i < 8 ? { animationDelay: `${i * 40}ms` } : undefined}
            >
              <Icon className={cn('mt-0.5 h-4 w-4', ICON_TONE[item.state])} aria-hidden="true" />
              <span className="min-w-0">
                <span className="block truncate font-mono text-xs text-muted-text">{item.repo}</span>
                <a href={item.url} target="_blank" rel="noopener noreferrer" className="block text-sm text-primary-text hover:text-accent">
                  {item.title}
                </a>
              </span>
              <span className="flex flex-col items-end gap-1">
                <span className={cn('rounded-sm border px-1.5 font-mono text-[10px] uppercase tracking-[0.06em]', STATE_STYLE[item.state])}>
                  {item.kind === 'pr' ? 'PR' : 'Issue'} {item.state}
                </span>
                <time dateTime={item.date} className="font-mono text-[11px] tabular-nums text-muted-text">
                  {new Date(item.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                </time>
              </span>
            </li>
          );
        })}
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

const MONTH = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

export const CommitRhythm = () => {
  if (!commitRhythm.length) return null;
  const max = Math.max(...commitRhythm.map((m) => m.commits));
  const total = commitRhythm.reduce((s, m) => s + m.commits, 0);
  return (
    <Panel title="Commits per month" meta={`${total} in 12 months`}>
      <ol className="flex h-28 items-end gap-1.5" aria-label="Commits per month">
        {commitRhythm.map(({ month, commits }) => {
          const monthIndex = Number(month.slice(5)) - 1;
          return (
            <li key={month} className="flex h-full flex-1 flex-col items-center justify-end gap-1" title={`${commits} commits in ${month}`}>
              <span className="sr-only">
                {month}: {commits} commits
              </span>
              <span aria-hidden="true" className="w-full rounded-t-sm bg-accent/80" style={{ height: `${max ? (commits / max) * 100 : 0}%`, minHeight: commits ? 2 : 0 }} />
              <span aria-hidden="true" className="font-mono text-[10px] text-muted-text">
                {MONTH[monthIndex]}
              </span>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
};
