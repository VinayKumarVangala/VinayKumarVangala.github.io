import { useRef, useState } from 'react';
import { Award, Brain, Cloud, Code2, ExternalLink, ShieldCheck } from 'lucide-react';
import { SegmentedControl, Select } from '@/components/controls';
import { CountUp } from '@/components/effects/CountUp';
import { OrgLogo } from '@/components/shared/OrgLogo';
import { TechIcon } from '@/components/shared/TechIcon';
import { certificationGroups, certifications } from '@/data/certifications';
import type { Certification } from '@/content/schema';
import { techIcon } from '@/lib/techIcons';
import { useElementWidth } from '@/lib/useElementWidth';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { cn } from '@/lib/utils';
import { SkillMap } from './SkillMap';
import { canonicalTech, projectsUsing, skillCategories } from './stackGraph';

type Tab = 'skills' | 'credentials';

const SkillsView = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const wide = useElementWidth(rootRef) >= 720;
  const [mode, setMode] = useState<'grid' | 'map'>('grid');
  const [category, setCategory] = useState<string>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const groups = category === 'all' ? skillCategories : skillCategories.filter((g) => g.id === category);

  const openInMap = (skill: string) => {
    setSelectedId(`tech:${canonicalTech(skill)}`);
    setMode('map');
  };

  const rail = wide ? (
    <nav aria-label="Skill categories" className="flex flex-col gap-0.5 border-r border-border p-2">
      {[{ id: 'all', label: 'All' }, ...skillCategories].map((g) => (
        <button
          key={g.id}
          type="button"
          aria-current={category === g.id ? 'page' : undefined}
          onClick={() => setCategory(g.id)}
          className={cn(
            'rounded px-2.5 py-1.5 text-left text-[13px] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent',
            category === g.id ? 'bg-surface-raised font-medium text-primary-text' : 'text-secondary-text hover:bg-surface-raised/60',
          )}
        >
          {g.label}
        </button>
      ))}
    </nav>
  ) : (
    <div className="border-b border-border p-3">
      <Select
        label="Category"
        hideLabel
        value={category}
        onChange={setCategory}
        options={[{ value: 'all', label: 'All categories' }, ...skillCategories.map((g) => ({ value: g.id, label: g.label }))]}
      />
    </div>
  );

  return (
    <div ref={rootRef} className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2">
        <p className="meta-label">{mode === 'grid' ? 'Skills by category' : 'Skills map'}</p>
        <SegmentedControl
          label="View"
          size="sm"
          value={mode}
          onChange={setMode}
          segments={[
            { value: 'grid', label: 'Grid' },
            { value: 'map', label: 'Map' },
          ]}
        />
      </div>
      {mode === 'map' ? (
        <div className="min-h-0 flex-1 p-4">
          <SkillMap selectedId={selectedId} onSelect={setSelectedId} />
        </div>
      ) : (
        <div className={cn('min-h-0 flex-1', wide ? 'grid grid-cols-[200px_1fr]' : 'flex flex-col')}>
          {rail}
          <div className="min-h-0 overflow-y-auto p-4">
            {groups.map((group) => (
              <section key={group.id} aria-labelledby={`skills-${group.id}`} className="mb-5">
                <h3 id={`skills-${group.id}`} className="meta-label mb-2">
                  {group.label}
                </h3>
                <ul className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2">
                  {group.items.map((skill) => {
                    const used = projectsUsing(skill);
                    const body = (
                      <>
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-surface-raised text-secondary-text">
                          {techIcon(skill) ? <TechIcon name={skill} size={16} decorative /> : <span className="font-mono text-[10px]">{skill.slice(0, 2)}</span>}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[13px] leading-tight text-primary-text">{skill}</span>
                          {used.length > 0 && (
                            <span className="block font-mono text-[10px] text-muted-text">
                              {used.length} project{used.length === 1 ? '' : 's'}
                            </span>
                          )}
                        </span>
                      </>
                    );
                    return (
                      <li key={skill}>
                        {used.length > 0 ? (
                          <button
                            type="button"
                            onClick={() => openInMap(skill)}
                            aria-label={`${skill}, used in ${used.length} project${used.length === 1 ? '' : 's'}. Show on map.`}
                            className="flex h-full w-full items-center gap-2.5 rounded-md border border-border bg-surface p-2 text-left transition-colors hover:border-accent/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                          >
                            {body}
                          </button>
                        ) : (
                          <div className="flex h-full items-center gap-2.5 rounded-md border border-border bg-surface p-2">{body}</div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const GROUP_ICONS: Record<string, React.ElementType> = {
  'Cloud & DevOps': Cloud,
  'Artificial Intelligence & Machine Learning': Brain,
  Cybersecurity: ShieldCheck,
  'Programming & Development': Code2,
};

interface IssuerCount {
  slug: string;
  name: string;
  count: number;
}

const issuerCounts: IssuerCount[] = Array.from(
  certifications
    .reduce((map, c) => map.set(c.issuerSlug, { slug: c.issuerSlug, name: c.issuer, count: (map.get(c.issuerSlug)?.count ?? 0) + 1 }), new Map<string, IssuerCount>())
    .values(),
).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

const CredentialCard = ({ credential: c }: { credential: Certification }) => {
  const body = (
    <>
      <OrgLogo slug={c.issuerSlug} name={c.issuer} size={48} className="rounded-lg" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-[14px] font-medium leading-snug text-primary-text">{c.title}</span>
        <span className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.06em] text-muted-text">{c.issuer}</span>
        {c.url && (
          <span className="mt-auto inline-flex items-center gap-1 pt-2.5 text-[12px] font-medium text-accent">
            Verify credential
            <ExternalLink className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
        )}
      </span>
    </>
  );
  const card = 'flex h-full gap-3.5 rounded-lg border border-border bg-surface p-3.5';
  return (
    <li>
      {c.url ? (
        <a
          href={c.url}
          target="_blank"
          rel="noopener noreferrer"
          title="Open the verification page"
          className={cn(
            card,
            'group transition-[border-color,box-shadow,transform] hover:-translate-y-px hover:border-accent/60 hover:shadow-[var(--shadow-window)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent motion-reduce:hover:translate-y-0',
          )}
        >
          {body}
          <span className="sr-only">(opens the verification page in a new tab)</span>
        </a>
      ) : (
        <div className={card}>{body}</div>
      )}
    </li>
  );
};

const CredentialsView = () => {
  const reducedMotion = useReducedMotion();
  const [issuer, setIssuer] = useState('all');
  const visible = certifications.filter((c) => issuer === 'all' || c.issuerSlug === issuer);
  const issuerName = issuerCounts.find((i) => i.slug === issuer)?.name;
  const chip = 'inline-flex h-10 items-center rounded-md border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent';

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <header className="flex flex-col gap-4 rounded-lg border border-border bg-background-elevated p-4 md:p-5">
        <div>
          <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <CountUp to={visible.length} instant={reducedMotion} className="font-mono text-[40px] font-semibold leading-none tabular-nums text-accent" />
            <span className="text-base font-medium text-primary-text">{issuer === 'all' ? 'verified credentials' : `from ${issuerName}`}</span>
          </p>
          <p className="mt-2 font-mono text-[12px] text-muted-text">
            {issuerCounts.length} issuers · {certificationGroups.length} areas · {certifications.filter((c) => c.url).length} with a public verification link
          </p>
        </div>
        <div role="group" aria-label="Filter by issuer" className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={issuer === 'all'}
            onClick={() => setIssuer('all')}
            className={cn(
              chip,
              'px-3 text-[13px] font-medium',
              issuer === 'all' ? 'border-accent bg-accent/15 text-primary-text' : 'border-border text-secondary-text hover:border-muted-text hover:text-primary-text',
            )}
          >
            All
          </button>
          {issuerCounts.map((i) => (
            <button
              key={i.slug}
              type="button"
              aria-pressed={issuer === i.slug}
              aria-label={`${i.name}, ${i.count} credential${i.count === 1 ? '' : 's'}`}
              title={i.name}
              onClick={() => setIssuer(issuer === i.slug ? 'all' : i.slug)}
              className={cn(chip, 'gap-2 py-1 pl-1 pr-2.5', issuer === i.slug ? 'border-accent bg-accent/15' : 'border-border hover:border-muted-text')}
            >
              <OrgLogo slug={i.slug} name={i.name} size={30} className="border-0" />
              <span className="font-mono text-[12px] tabular-nums text-secondary-text">{i.count}</span>
            </button>
          ))}
        </div>
      </header>

      {certificationGroups.map((group) => {
        const items = visible.filter((c) => c.group === group);
        if (!items.length) return null;
        const Icon = GROUP_ICONS[group] ?? Award;
        return (
          <section key={group} aria-labelledby={`shelf-${group}`}>
            <div className="mb-3 flex items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-surface-raised text-accent">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <h3 id={`shelf-${group}`} className="text-[15px] font-semibold text-primary-text">
                {group}
              </h3>
              <span className="font-mono text-[12px] text-muted-text">{items.length}</span>
              <span aria-hidden="true" className="ml-1 h-1 flex-1 overflow-hidden rounded-full bg-surface-raised">
                <span className="block h-full rounded-full bg-accent/70" style={{ width: `${(items.length / visible.length) * 100}%` }} />
              </span>
            </div>
            <ul aria-label={group} className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-3">
              {items.map((c) => (
                <CredentialCard key={c.id} credential={c} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
};

export const StackApp = () => {
  const [tab, setTab] = useState<Tab>('skills');
  return (
    <div className="flex h-full flex-col">
      <div role="tablist" aria-label="Stack" className="flex shrink-0 gap-1 border-b border-border px-3">
        {(
          [
            ['skills', 'Skills'],
            ['credentials', 'Credentials'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={cn(
              '-mb-px border-b-2 px-3 py-2 text-[13px] font-medium transition-colors',
              tab === id ? 'border-accent text-primary-text' : 'border-transparent text-muted-text hover:text-primary-text',
            )}
          >
            {label}
            {id === 'credentials' && (
              <span className="ml-1.5 rounded bg-accent/15 px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-accent">{certifications.length}</span>
            )}
          </button>
        ))}
      </div>
      <div role="tabpanel" aria-label={tab === 'skills' ? 'Skills' : 'Credentials'} className="min-h-0 flex-1 overflow-y-auto">
        {tab === 'skills' ? <SkillsView /> : <CredentialsView />}
      </div>
    </div>
  );
};
