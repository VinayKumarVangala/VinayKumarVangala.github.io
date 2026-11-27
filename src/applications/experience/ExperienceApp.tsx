import { useRef, useState } from 'react';
import { SegmentedControl } from '@/components/controls';
import { useElementWidth } from '@/lib/useElementWidth';
import { CareerChart } from './CareerChart';
import { CompactStrip } from './CompactStrip';
import { Timeline } from './Timeline';
import { filterItems, timelineItems, timelineNodeId, type ExperienceFilter } from './timelineItems';

const WIDE_LAYOUT = 900;

export const ExperienceApp = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const width = useElementWidth(rootRef);
  const wide = width >= WIDE_LAYOUT;
  const [filter, setFilter] = useState<ExperienceFilter>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const items = filterItems(filter);

  const select = (id: string) => {
    const item = timelineItems.find((i) => i.id === id);
    if (item && !items.includes(item)) setFilter('all');
    setExpandedId(id);
    requestAnimationFrame(() => {
      const node = document.getElementById(timelineNodeId(id));
      node?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      node?.querySelector<HTMLElement>('[data-node]')?.focus({ preventScroll: true });
    });
  };

  return (
    <div ref={rootRef} className="min-h-full">
      {width > 0 && (wide ? <CareerChart width={width - 48} selectedId={expandedId} onSelect={select} /> : <CompactStrip selectedId={expandedId} onSelect={select} />)}

      <section aria-labelledby="experience-detail-title" className="px-4 pb-8 pt-6 md:px-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 id="experience-detail-title" className="section-title text-primary-text">
            Timeline
          </h2>
          <SegmentedControl
            label="Filter timeline"
            value={filter}
            onChange={setFilter}
            size="sm"
            segments={[
              { value: 'all', label: 'All' },
              { value: 'work', label: 'Work and training' },
              { value: 'community', label: 'Community and leadership' },
            ]}
          />
        </div>
        <Timeline items={items} wide={wide} expandedId={expandedId} onToggle={(id) => setExpandedId((open) => (open === id ? null : id))} />
      </section>
    </div>
  );
};
