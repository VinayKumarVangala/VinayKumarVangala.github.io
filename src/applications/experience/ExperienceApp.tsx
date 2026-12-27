import { useState } from 'react';
import { SegmentedControl } from '@/components/controls';
import { OrgLogo } from '@/components/shared/OrgLogo';
import { communityRoles } from '@/data/community';
import { currentRole, work, type WorkEntry } from '@/data/work';
import { formatDuration, formatRange, monthsBetween, parseYearMonth } from '@/lib/dates';
import { cn } from '@/lib/utils';

type Filter = 'all' | 'work' | 'community';

const newestFirst = [...work].sort((a, b) => b.start.localeCompare(a.start));

const byYear = (entries: WorkEntry[]) => {
  const groups = new Map<number, WorkEntry[]>();
  for (const entry of entries) {
    const year = parseYearMonth(entry.start).year;
    groups.set(year, [...(groups.get(year) ?? []), entry]);
  }
  return [...groups.entries()];
};

const earliest = newestFirst[newestFirst.length - 1];
const totalMonths = earliest ? monthsBetween(earliest.start, `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`) : 0;

const TimelineEntry = ({ entry }: { entry: WorkEntry }) => {
  const isCurrent = entry.id === currentRole.id;
  const ongoing = !entry.end;
  return (
    <li className="relative grid grid-cols-[56px_minmax(0,1fr)] gap-4 pb-8 last:pb-2">
      <span className="relative z-[1] flex justify-center">
        <OrgLogo slug={entry.orgSlug} size={52} className={cn('rounded-lg shadow-sm', isCurrent && 'current-ring ring-2 ring-accent')} />
      </span>
      <article aria-labelledby={`role-${entry.id}`} className="rounded-lg border border-border bg-surface p-4">
        <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
          <div className="min-w-0">
            <h3 id={`role-${entry.id}`} className="text-base font-semibold leading-snug text-primary-text">
              {entry.role}
            </h3>
            <p className="text-sm text-secondary-text">{entry.organization}</p>
          </div>
          <div className="flex flex-col items-start gap-1 sm:items-end sm:text-right">
            <span className="font-mono text-xs tabular-nums text-secondary-text">{formatRange(entry.start, entry.end)}</span>
            <span className="flex items-center gap-1.5">
              <span className="font-mono text-[11px] tabular-nums text-muted-text">{formatDuration(entry.start, entry.end)}</span>
              <span className="rounded-sm border border-border px-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-muted-text">{entry.type}</span>
              {ongoing && (
                <span className="rounded-sm border border-accent/50 px-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-accent">Current</span>
              )}
            </span>
          </div>
        </header>
        <ul className="mt-3 flex flex-col gap-1.5 border-t border-border pt-3">
          {entry.bullets.map((bullet) => (
            <li key={bullet} className="relative pl-4 text-sm leading-relaxed text-secondary-text">
              <span aria-hidden="true" className="absolute left-0 top-[0.6em] h-1.5 w-1.5 rounded-full bg-accent/70" />
              {bullet}
            </li>
          ))}
        </ul>
      </article>
    </li>
  );
};

const CommunitySection = () => (
  <section aria-labelledby="community-title" className="flex flex-col gap-3">
    <h3 id="community-title" className="meta-label">
      Leadership and community
    </h3>
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-3">
      {communityRoles.map((role) => (
        <li key={role.id} className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3">
          <OrgLogo slug={role.orgSlug} size={44} className="rounded-lg" />
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-primary-text">{role.role}</span>
            <span className="block text-[13px] leading-snug text-secondary-text">{role.organization}</span>
            {role.start && <span className="block font-mono text-[11px] tabular-nums text-muted-text">{formatRange(role.start, role.end)}</span>}
          </span>
        </li>
      ))}
    </ul>
  </section>
);

export const ExperienceApp = () => {
  const [filter, setFilter] = useState<Filter>('all');
  const entries = filter === 'community' ? newestFirst.filter((e) => e.type === 'Community') : newestFirst;
  const showCommunity = filter !== 'work';

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-5 py-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="section-title text-primary-text">Experience</h2>
          <p className="font-mono text-xs text-muted-text">
            {work.length} roles · {Math.floor(totalMonths / 12)} yr {totalMonths % 12} mo since {earliest ? formatRange(earliest.start).split(' to ')[0] : ''}
          </p>
        </div>
        <SegmentedControl
          label="Show"
          size="sm"
          value={filter}
          onChange={setFilter}
          segments={[
            { value: 'all', label: 'All' },
            { value: 'work', label: 'Work and training' },
            { value: 'community', label: 'Community' },
          ]}
        />
      </header>

      {entries.length > 0 && (
        <div className="relative">
          <span aria-hidden="true" className="absolute bottom-4 left-[27px] top-2 w-0.5 bg-border" />
          {byYear(entries).map(([year, items]) => (
            <section key={year} aria-labelledby={`year-${year}`}>
              <h3 id={`year-${year}`} className="relative z-[1] mb-4 ml-[6px] inline-flex rounded-md border border-border bg-background px-2 py-0.5 font-mono text-xs font-medium tabular-nums text-secondary-text">
                {year}
              </h3>
              <ol aria-label={`Roles starting in ${year}`}>
                {items.map((entry) => (
                  <TimelineEntry key={entry.id} entry={entry} />
                ))}
              </ol>
            </section>
          ))}
        </div>
      )}

      {showCommunity && <CommunitySection />}
    </div>
  );
};
