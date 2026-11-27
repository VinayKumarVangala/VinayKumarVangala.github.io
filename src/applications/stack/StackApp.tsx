import { useRef, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { SegmentedControl, Select } from '@/components/controls';
import { CountUp } from '@/components/effects/CountUp';
import { OrgLogo } from '@/components/shared/OrgLogo';
import { TechIcon } from '@/components/shared/TechIcon';
import { certificationGroups, certifications } from '@/data/certifications';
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

const CredentialsView = () => {
  const reducedMotion = useReducedMotion();
  const [issuer, setIssuer] = useState('all');
  const issuers = Array.from(new Set(certifications.map((c) => c.issuer))).sort();
  const visible = certifications.filter((c) => issuer === 'all' || c.issuer === issuer);

  return (
    <div className="flex flex-col gap-5 p-4 md:p-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <p className="flex items-baseline gap-2">
          <CountUp to={visible.length} instant={reducedMotion} className="font-mono text-3xl tabular-nums text-primary-text" />
          <span className="meta-label">{issuer === 'all' ? 'certifications' : `from ${issuer}`}</span>
        </p>
        <Select label="Issuer" value={issuer} onChange={setIssuer} options={[{ value: 'all', label: 'All issuers' }, ...issuers.map((i) => ({ value: i, label: i }))]} className="w-56" />
      </div>
      {certificationGroups.map((group) => {
        const items = visible.filter((c) => c.group === group);
        if (!items.length) return null;
        return (
          <section key={group} aria-labelledby={`shelf-${group}`}>
            <h3 id={`shelf-${group}`} className="meta-label mb-2 border-b border-border pb-1">
              {group} <span className="text-muted-text">· {items.length}</span>
            </h3>
            <ul aria-label={group} className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-3">
              {items.map((c) => {
                const body = (
                  <>
                    <OrgLogo slug={c.issuerSlug} size={36} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium leading-snug text-primary-text">{c.title}</span>
                      <span className="block text-xs text-secondary-text">{c.issuer}</span>
                    </span>
                    {c.url && <ExternalLink className="h-4 w-4 shrink-0 text-muted-text transition-colors group-hover:text-accent" aria-hidden="true" />}
                  </>
                );
                return (
                  <li key={c.id}>
                    {c.url ? (
                      <a
                        href={c.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Open the verification page"
                        className="group flex h-full gap-3 rounded-lg border border-border bg-surface p-3 transition-colors hover:border-accent/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                      >
                        {body}
                        <span className="sr-only">(opens the verification page in a new tab)</span>
                      </a>
                    ) : (
                      <div className="flex h-full gap-3 rounded-lg border border-border bg-surface p-3">{body}</div>
                    )}
                  </li>
                );
              })}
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
          </button>
        ))}
      </div>
      <div role="tabpanel" aria-label={tab === 'skills' ? 'Skills' : 'Credentials'} className="min-h-0 flex-1 overflow-y-auto">
        {tab === 'skills' ? <SkillsView /> : <CredentialsView />}
      </div>
    </div>
  );
};
