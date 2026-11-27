import { useMemo, useRef, useState } from 'react';
import { work } from '@/data/work';
import { education } from '@/data/education';
import { communityRoles } from '@/data/community';
import { OrgLogo } from '@/components/shared/OrgLogo';
import { SegmentedControl } from '@/components/controls';
import { formatDuration, formatMonth, formatRange, parseYearMonth, toYearMonth } from '@/lib/dates';
import { cn } from '@/lib/utils';
import { AXES, endPositionOf, estimateLabelWidth, isInAxis, placeBars, positionOf, yearTicks, type ZoomLevel } from './chartModel';

const LANE_LABEL_WIDTH = 132;
const ROW_HEIGHT = 36;
const BAR_HEIGHT = 28;
const EDUCATION_LANE_HEIGHT = 64;
const COMMUNITY_LANE_HEIGHT = 52;
const SHORT_INSTITUTION: Record<string, string> = { snist: 'SNIST', gie: 'GIE', 'st-patricks': "St. Patrick's" };

interface Tip {
  title: string;
  detail: string;
  meta: string;
  x: number;
  y: number;
}

export interface CareerChartProps {
  width: number;
  selectedId: string | null;
  onSelect: (id: string) => void;
  today?: Date;
}

export const CareerChart = ({ width, selectedId, onSelect, today = new Date() }: CareerChartProps) => {
  const [zoom, setZoom] = useState<ZoomLevel>('all');
  const [tip, setTip] = useState<Tip | null>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const axis = AXES[zoom];
  const trackWidth = Math.max(0, width - LANE_LABEL_WIDTH - 16);

  const bars = useMemo(
    () =>
      placeBars(
        work.map((w) => ({ id: w.id, start: w.start, end: w.end, labelWidth: estimateLabelWidth(w.role) })),
        axis,
        trackWidth,
        today,
      ),
    [axis, trackWidth, today],
  );
  const workRows = Math.max(1, ...bars.map((b) => b.row + 1));
  const workLaneHeight = workRows * ROW_HEIGHT + 12;
  const totalHeight = workLaneHeight + EDUCATION_LANE_HEIGHT + COMMUNITY_LANE_HEIGHT;

  const todayMonth = toYearMonth(today);
  const monthStart = positionOf(todayMonth, axis);
  const monthEnd = endPositionOf(todayMonth, axis);
  const todayX = (monthStart + (monthEnd - monthStart) * ((today.getDate() - 1) / 31)) * trackWidth;

  const showTip = (e: React.PointerEvent | React.FocusEvent, content: Omit<Tip, 'x' | 'y'>) => {
    const host = chartRef.current?.getBoundingClientRect();
    const target = (e.currentTarget as HTMLElement).getBoundingClientRect();
    if (!host) return;
    setTip({ ...content, x: target.left - host.left + Math.min(target.width, 160) / 2, y: target.top - host.top });
  };

  return (
    <section aria-labelledby="career-chart-title" className="px-6 pt-5">
      <div className="mb-3 flex items-center justify-between gap-4">
        <h2 id="career-chart-title" className="meta-label">
          Career, {zoom === 'all' ? '2022 to 2028' : '2024 on'}
        </h2>
        <SegmentedControl
          size="sm"
          label="Chart range"
          value={zoom}
          onChange={setZoom}
          segments={[
            { value: 'all', label: 'All' },
            { value: 'recent', label: '2024 on' },
          ]}
        />
      </div>

      <div ref={chartRef} className="relative rounded-lg border border-border bg-surface" onPointerLeave={() => setTip(null)}>
        <div className="relative" style={{ height: totalHeight }}>
          <Lane label="Work and training" top={0} height={workLaneHeight} />
          <Lane label="Education" top={workLaneHeight} height={EDUCATION_LANE_HEIGHT} />
          <Lane label="Community and leadership" top={workLaneHeight + EDUCATION_LANE_HEIGHT} height={COMMUNITY_LANE_HEIGHT} last />

          <div className="absolute inset-y-0" style={{ left: LANE_LABEL_WIDTH, width: trackWidth }}>
            {yearTicks(axis).map((year) => {
              const x = positionOf(`${year}-01`, axis) * trackWidth;
              return <span key={year} aria-hidden="true" className="absolute inset-y-0 w-px bg-border/50" style={{ left: x }} />;
            })}

            {isInAxis(todayMonth, axis) && (
              <span aria-hidden="true" className="absolute inset-y-0 z-[1] w-px bg-accent" style={{ left: todayX }}>
                <span className="absolute -top-0 left-1 rounded-sm bg-accent px-1 font-mono text-[10px] font-medium uppercase leading-4 text-accent-contrast">
                  Today
                </span>
              </span>
            )}

            <ul aria-label="Work and training" className="absolute inset-x-0 top-0" style={{ height: workLaneHeight }}>
              {bars.map((bar) => {
                const entry = work.find((w) => w.id === bar.id)!;
                const range = formatRange(entry.start, entry.end);
                const duration = formatDuration(entry.start, entry.end, today);
                const tipContent = { title: entry.role, detail: entry.organization, meta: `${range} · ${duration}` };
                return (
                  <li key={bar.id} className="absolute" style={{ left: bar.left, top: 8 + bar.row * ROW_HEIGHT }}>
                    <button
                      type="button"
                      data-chart-entry={entry.id}
                      aria-label={`${entry.role}, ${entry.organization}, ${range}`}
                      aria-pressed={selectedId === entry.id}
                      onClick={() => onSelect(entry.id)}
                      onPointerEnter={(e) => showTip(e, tipContent)}
                      onFocus={(e) => showTip(e, tipContent)}
                      onBlur={() => setTip(null)}
                      className="group relative flex items-center gap-1.5 text-left outline-none"
                      style={{ height: BAR_HEIGHT }}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          'absolute inset-y-0 left-0 rounded-md border transition-colors',
                          selectedId === entry.id ? 'border-accent bg-accent/35' : 'border-accent/50 bg-accent/15 group-hover:bg-accent/25',
                          !entry.end && 'rounded-r-none border-r-0',
                          'group-focus-visible:ring-2 group-focus-visible:ring-accent',
                        )}
                        style={{ width: Math.max(6, bar.right - bar.left) }}
                      />
                      <span className="relative ml-1">
                        <OrgLogo slug={entry.orgSlug} size={20} />
                      </span>
                      <span className="relative whitespace-nowrap pr-2 text-xs font-medium text-primary-text">{entry.role}</span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <ul aria-label="Education" className="absolute inset-x-0" style={{ top: workLaneHeight, height: EDUCATION_LANE_HEIGHT }}>
              {education
                .filter((e) => isInAxis(e.end, axis))
                .map((e) => {
                  const x = (positionOf(e.end, axis) + endPositionOf(e.end, axis)) / 2 * trackWidth;
                  const year = parseYearMonth(e.end).year;
                  const status = e.status === 'in-progress' ? `expected ${formatMonth(e.end)}` : `completed ${formatMonth(e.end)}`;
                  const tipContent = { title: e.field ? `${e.qualification}, ${e.field}` : e.qualification, detail: e.institution, meta: status };
                  return (
                    <li
                      key={e.id}
                      tabIndex={0}
                      aria-label={`${tipContent.title}, ${e.institution}, ${status}`}
                      onPointerEnter={(ev) => showTip(ev, tipContent)}
                      onFocus={(ev) => showTip(ev, tipContent)}
                      onBlur={() => setTip(null)}
                      className={cn(
                        'absolute top-1/2 flex -translate-y-1/2 items-center gap-1.5 rounded outline-none focus-visible:ring-2 focus-visible:ring-accent',
                        x > trackWidth - 140 && 'flex-row-reverse',
                      )}
                      style={x > trackWidth - 140 ? { right: trackWidth - x - 7 } : { left: x - 7 }}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          'h-3.5 w-3.5 shrink-0 rotate-45 border-2 border-accent',
                          e.status === 'completed' ? 'bg-accent' : 'bg-surface',
                        )}
                      />
                      <OrgLogo slug={e.orgSlug} size={20} />
                      <span className="whitespace-nowrap text-xs text-secondary-text">
                        {SHORT_INSTITUTION[e.orgSlug] ?? e.institution} <span className="font-mono text-muted-text">{year}</span>
                      </span>
                    </li>
                  );
                })}
            </ul>

            <div
              className="absolute inset-x-0 z-[2] flex items-center justify-end gap-2 pr-1"
              style={{ top: workLaneHeight + EDUCATION_LANE_HEIGHT, height: COMMUNITY_LANE_HEIGHT }}
            >
              <span className="meta-label mr-1 rounded-sm bg-surface px-1.5 py-0.5">Roles (dates not set)</span>
              {communityRoles.map((role) => (
                <button
                  key={role.id}
                  type="button"
                  aria-label={`${role.role}, ${role.organization}`}
                  aria-pressed={selectedId === role.id}
                  onClick={() => onSelect(role.id)}
                  onPointerEnter={(e) => showTip(e, { title: role.role, detail: role.organization, meta: 'Dates not set' })}
                  onFocus={(e) => showTip(e, { title: role.role, detail: role.organization, meta: 'Dates not set' })}
                  onBlur={() => setTip(null)}
                  className={cn(
                    'flex h-8 items-center gap-1.5 rounded-md border bg-surface-raised pl-1 pr-2 text-xs font-medium text-primary-text transition-colors',
                    selectedId === role.id ? 'border-accent' : 'border-border hover:border-muted-text',
                  )}
                >
                  <OrgLogo slug={role.orgSlug} size={22} />
                  {role.shortName}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div aria-hidden="true" className="relative h-7 border-t border-border" style={{ marginLeft: LANE_LABEL_WIDTH, width: trackWidth }}>
          {yearTicks(axis).slice(0, -1).map((year) => (
            <span
              key={year}
              className="absolute top-1.5 -translate-x-1/2 font-mono text-[11px] tabular-nums text-muted-text"
              style={{ left: positionOf(`${year}-01`, axis) * trackWidth }}
            >
              {year}
            </span>
          ))}
        </div>

        {tip && (
          <div
            role="tooltip"
            className="pointer-events-none absolute z-10 w-max max-w-[260px] -translate-x-1/2 -translate-y-full rounded-md border border-border bg-background-elevated px-3 py-2 shadow-[var(--shadow-window)]"
            style={{ left: tip.x, top: tip.y - 8 }}
          >
            <p className="text-[13px] font-semibold text-primary-text">{tip.title}</p>
            <p className="text-xs text-secondary-text">{tip.detail}</p>
            <p className="mt-0.5 font-mono text-[11px] text-muted-text">{tip.meta}</p>
          </div>
        )}
      </div>
    </section>
  );
};

const Lane = ({ label, top, height, last }: { label: string; top: number; height: number; last?: boolean }) => (
  <div className={cn('absolute inset-x-0 flex items-center', !last && 'border-b border-border/70')} style={{ top, height }}>
    <span className="w-[132px] shrink-0 px-3 text-xs font-medium leading-tight text-secondary-text">{label}</span>
  </div>
);
