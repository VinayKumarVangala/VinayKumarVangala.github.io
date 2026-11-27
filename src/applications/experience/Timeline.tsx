import { useEffect, useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { OrgLogo } from '@/components/shared/OrgLogo';
import { formatDuration, formatRange } from '@/lib/dates';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { cn } from '@/lib/utils';
import { currentRole } from '@/data/work';
import { timelineNodeId, type TimelineItem } from './timelineItems';

export interface TimelineProps {
  items: TimelineItem[];
  wide: boolean;
  expandedId: string | null;
  onToggle: (id: string) => void;
}

/** Fills the spine in proportion to how much of the list has scrolled into view. */
const useSpineProgress = (listRef: React.RefObject<HTMLElement>, fillRef: React.RefObject<HTMLElement>, disabled: boolean) => {
  useEffect(() => {
    const list = listRef.current;
    const fill = fillRef.current;
    if (!list || !fill) return;
    if (disabled) {
      fill.style.transform = 'scaleY(1)';
      return;
    }
    const scroller = list.closest<HTMLElement>('.app-body');
    const update = () => {
      const listRect = list.getBoundingClientRect();
      const viewBottom = scroller ? scroller.getBoundingClientRect().bottom : window.innerHeight;
      const progress = Math.min(1, Math.max(0, (viewBottom - listRect.top) / listRect.height));
      fill.style.transform = `scaleY(${progress})`;
    };
    update();
    scroller?.addEventListener('scroll', update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(list);
    return () => {
      scroller?.removeEventListener('scroll', update);
      observer.disconnect();
    };
  }, [listRef, fillRef, disabled]);
};

export const Timeline = ({ items, wide, expandedId, onToggle }: TimelineProps) => {
  const listRef = useRef<HTMLOListElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();
  useSpineProgress(listRef, fillRef, reducedMotion);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const nodes = Array.from(listRef.current?.querySelectorAll<HTMLElement>('[data-node]') ?? []);
    const index = nodes.indexOf(document.activeElement as HTMLElement);
    if (index === -1) return;
    e.preventDefault();
    nodes[Math.min(nodes.length - 1, Math.max(0, index + (e.key === 'ArrowDown' ? 1 : -1)))]?.focus();
  };

  return (
    <ol ref={listRef} aria-label="Experience timeline" onKeyDown={onKeyDown} className="relative flex flex-col gap-5 pb-2">
      <span
        aria-hidden="true"
        className={cn('absolute bottom-0 top-0 w-0.5 bg-border/70', wide ? 'left-1/2 -translate-x-1/2' : 'left-[21px]')}
      >
        <span ref={fillRef} className="absolute inset-0 origin-top bg-[var(--spine)] transition-transform duration-150 ease-out" />
      </span>
      {items.map((item, index) => (
        <TimelineNode
          key={item.id}
          item={item}
          side={wide ? (index % 2 === 0 ? 'left' : 'right') : 'right'}
          wide={wide}
          expanded={expandedId === item.id}
          onToggle={() => onToggle(item.id)}
        />
      ))}
    </ol>
  );
};

interface TimelineNodeProps {
  item: TimelineItem;
  side: 'left' | 'right';
  wide: boolean;
  expanded: boolean;
  onToggle: () => void;
}

const TimelineNode = ({ item, side, wide, expanded, onToggle }: TimelineNodeProps) => {
  const expandable = item.bullets.length > 0;
  const panelId = `${timelineNodeId(item.id)}-details`;

  const header = (
    <>
      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-accent">{item.typeLabel}</span>
        {item.current && (
          <span className="rounded-sm border border-accent/50 px-1 font-mono text-[10px] uppercase tracking-[0.06em] text-accent">Current</span>
        )}
      </span>
      <span className="mt-1 block text-base font-semibold leading-snug text-primary-text">{item.role}</span>
      <span className="block text-sm text-secondary-text">{item.organization}</span>
      {item.start && (
        <span className="mt-1.5 block font-mono text-xs tabular-nums text-muted-text">
          {formatRange(item.start, item.end)} · {formatDuration(item.start, item.end)}
        </span>
      )}
    </>
  );

  const card = (
    <div
      className={cn(
        'rounded-lg border bg-surface transition-colors',
        expanded ? 'border-accent/60' : 'border-border',
        item.id === currentRole.id && 'current-ring',
      )}
    >
      {expandable ? (
        <button
          type="button"
          data-node
          aria-expanded={expanded}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex w-full items-start justify-between gap-3 rounded-lg p-4 text-left outline-none hover:bg-surface-raised/40 focus-visible:ring-2 focus-visible:ring-accent"
        >
          <span className="min-w-0">{header}</span>
          <ChevronDown
            aria-hidden="true"
            className={cn('mt-0.5 h-4 w-4 shrink-0 text-muted-text transition-transform duration-200', expanded && 'rotate-180')}
          />
        </button>
      ) : (
        <div data-node tabIndex={0} className="rounded-lg p-4 outline-none focus-visible:ring-2 focus-visible:ring-accent">
          {header}
        </div>
      )}
      {expandable && expanded && (
        <ul id={panelId} className="mx-4 mb-4 flex list-none flex-col gap-2 border-t border-border pt-3">
          {item.bullets.map((bullet) => (
            <li key={bullet} className="relative pl-4 text-sm leading-relaxed text-secondary-text">
              <span aria-hidden="true" className="absolute left-0 top-[0.6em] h-1.5 w-1.5 rounded-full bg-accent/70" />
              {bullet}
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  const node = (
    <span className="relative z-[1] flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-background shadow-sm">
      <OrgLogo slug={item.orgSlug} size={32} />
    </span>
  );

  if (!wide) {
    return (
      <li id={timelineNodeId(item.id)} className="grid scroll-mt-4 grid-cols-[44px_1fr] gap-3">
        <span className="pt-3">{node}</span>
        {card}
      </li>
    );
  }

  return (
    <li id={timelineNodeId(item.id)} className="grid scroll-mt-4 grid-cols-[1fr_44px_1fr] items-start gap-4">
      <div className={cn(side === 'left' ? 'col-start-1' : 'col-start-3 row-start-1')}>{card}</div>
      <span className="col-start-2 row-start-1 pt-3">{node}</span>
    </li>
  );
};
