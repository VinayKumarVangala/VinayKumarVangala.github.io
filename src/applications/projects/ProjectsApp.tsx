import { useRef, useState } from 'react';
import { LayoutGrid, List, Search } from 'lucide-react';
import { SegmentedControl } from '@/components/controls';
import { Tooltip } from '@/components/shared/Tooltip';
import { useElementWidth } from '@/lib/useElementWidth';
import { cn } from '@/lib/utils';
import { ProjectCard, ProjectRow } from './ProjectCard';
import { ProjectDetail } from './ProjectDetail';
import { MoreRepositories } from './MoreRepositories';
import { matchesQuery, projectCategories, projectViews } from './projectModel';

type View = 'grid' | 'list';

/**
 * Span in the six-column bento at wide widths: a lead card with two beside it, then rows of three.
 * A short last row stretches to fill the width.
 */
const bentoSpan = (index: number, count: number) => {
  if (index === 0) return 'col-span-4 row-span-2';
  const inLastRow = (count - 3) % 3;
  if (index < 3 || index < count - inLastRow) return 'col-span-2';
  return inLastRow === 1 ? 'col-span-6' : 'col-span-3';
};

const SPLIT_MIN_WIDTH = 860;
const BENTO_MIN_WIDTH = 760;

export const ProjectsApp = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const width = useElementWidth(rootRef);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [view, setView] = useState<View>('grid');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const open = (id: string | null) => {
    setSelectedId(id);
    const scroller = rootRef.current?.closest('.app-body');
    if (scroller) scroller.scrollTop = 0;
  };

  const visible = projectViews.filter((p) => (category === 'all' || p.category.includes(category)) && matchesQuery(p, query));
  const selected = projectViews.find((p) => p.id === selectedId) ?? null;
  const split = width >= SPLIT_MIN_WIDTH;
  const bento = width >= BENTO_MIN_WIDTH && view === 'grid' && !selected && !query && category === 'all';
  const filtered = visible.length !== projectViews.length;

  if (selected && !split) {
    return (
      <div ref={rootRef} className="min-h-full">
        <ProjectDetail project={selected} narrow onClose={() => open(null)} />
      </div>
    );
  }

  const header = (
    <header className="flex flex-col gap-3 border-b border-border px-5 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="section-title text-primary-text">Projects</h2>
        <div className={cn('flex items-center gap-2', selected && 'w-full')}>
          <label className={cn('relative', selected && 'flex-1')}>
            <span className="sr-only">Search projects</span>
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-text" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              className="h-8 w-full min-w-44 rounded-md border border-border bg-surface pl-8 pr-2 text-[13px] text-primary-text placeholder:text-muted-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            />
          </label>
          {!selected && (
          <div className="flex rounded-md border border-border bg-background-elevated p-0.5" role="group" aria-label="Layout">
            {(['grid', 'list'] as const).map((option) => {
              const Icon = option === 'grid' ? LayoutGrid : List;
              const label = option === 'grid' ? 'Grid view' : 'List view';
              return (
                <Tooltip key={option} text={label}>
                  <button
                    type="button"
                    aria-label={label}
                    aria-pressed={view === option}
                    onClick={() => setView(option)}
                    className={cn('flex h-7 w-7 items-center justify-center rounded', view === option ? 'bg-surface-raised text-primary-text' : 'text-muted-text hover:text-primary-text')}
                  >
                    <Icon className="h-4 w-4" />
                  </button>
                </Tooltip>
              );
            })}
          </div>
          )}
        </div>
      </div>
      {!selected && (
      <div className="-mx-5 overflow-x-auto px-5">
        <SegmentedControl
          label="Category"
          size="sm"
          value={category}
          onChange={setCategory}
          segments={[{ value: 'all', label: 'All' }, ...projectCategories.map((c) => ({ value: c, label: c }))]}
        />
      </div>
      )}
    </header>
  );

  const list = (
    <div className={cn('p-5', selected && 'p-3')}>
      {visible.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-text">No project matches "{query}".</p>
      ) : view === 'list' || selected ? (
        <ul className="flex flex-col gap-1" aria-label="Projects">
          {visible.map((p) => (
            <li key={p.id}>
              <ProjectRow project={p} selected={p.id === selectedId} onOpen={() => open(p.id)} />
            </li>
          ))}
        </ul>
      ) : (
        <ul
          aria-label="Projects"
          className={cn('grid gap-4', bento ? 'grid-cols-6' : width >= 560 ? 'grid-cols-2' : 'grid-cols-1')}
        >
          {visible.map((p, i) => (
            <li key={p.id} className={cn('flex', bento && bentoSpan(i, visible.length))}>
              <ProjectCard
                project={p}
                selected={false}
                featured={bento && i === 0}
                className="w-full"
                onOpen={() => open(p.id)}
              />
            </li>
          ))}
        </ul>
      )}
      {filtered && visible.length > 0 && !selected && (
        <p className="mt-3 font-mono text-xs text-muted-text">
          {visible.length} of {projectViews.length}
        </p>
      )}
    </div>
  );

  return (
    <div ref={rootRef} className={selected ? 'h-full' : 'min-h-full'}>
      {selected ? (
        <div className="grid h-full grid-cols-[300px_1fr]">
          <div className="overflow-y-auto border-r border-border">
            {header}
            {list}
          </div>
          <div className="min-w-0 overflow-y-auto bg-surface">
            <ProjectDetail project={selected} narrow={false} onClose={() => open(null)} />
          </div>
        </div>
      ) : (
        <>
          {header}
          {list}
          <MoreRepositories />
        </>
      )}
    </div>
  );
};
