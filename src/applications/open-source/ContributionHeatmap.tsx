import { useState } from 'react';
import { contributionTotal, contributionWeeks, type ContributionDay } from './githubData';

const CELL = 11;
const GAP = 3;
const STEP = CELL + GAP;
const LEFT = 28;
const TOP = 16;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const describe = (day: ContributionDay) => {
  const date = new Date(`${day.date}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  return `${day.count === 0 ? 'No' : day.count} contribution${day.count === 1 ? '' : 's'} on ${date}`;
};

/** 53 x 7 contribution calendar in five accent steps. Renders nothing until the sync provides data. */
export const ContributionHeatmap = () => {
  const [hovered, setHovered] = useState<{ day: ContributionDay; x: number; y: number } | null>(null);
  if (!contributionWeeks.length) return null;

  const width = LEFT + contributionWeeks.length * STEP;
  const height = TOP + 7 * STEP;
  const monthLabels = contributionWeeks.flatMap((days, x) => {
    const first = days[0];
    if (!first) return [];
    const date = new Date(`${first.date}T00:00:00`);
    return date.getDate() <= 7 ? [{ x, label: MONTHS[date.getMonth()] }] : [];
  });

  return (
    <section aria-labelledby="heatmap-title" className="rounded-lg border border-border bg-surface p-4">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h3 id="heatmap-title" className="meta-label">
          Contributions, last 12 months
        </h3>
        <span className="font-mono text-xs tabular-nums text-secondary-text">{contributionTotal} total</span>
      </div>
      <div className="relative overflow-x-auto">
        <svg width={width} height={height} role="img" aria-label={`${contributionTotal} contributions in the last year`} className="block">
          {monthLabels.map(({ x, label }) => (
            <text key={`${label}-${x}`} x={LEFT + x * STEP} y={10} className="fill-[var(--color-muted-text)] font-mono text-[10px]">
              {label}
            </text>
          ))}
          {['Mon', 'Wed', 'Fri'].map((label, i) => (
            <text key={label} x={0} y={TOP + (1 + i * 2) * STEP + CELL - 2} className="fill-[var(--color-muted-text)] font-mono text-[10px]">
              {label}
            </text>
          ))}
          {contributionWeeks.map((days, x) =>
            days.map((day) => {
              const y = new Date(`${day.date}T00:00:00`).getDay();
              return (
                <rect
                  key={day.date}
                  x={LEFT + x * STEP}
                  y={TOP + y * STEP}
                  width={CELL}
                  height={CELL}
                  rx={2}
                  fill={`var(--heat-${day.level})`}
                  onPointerEnter={() => setHovered({ day, x: LEFT + x * STEP, y: TOP + y * STEP })}
                  onPointerLeave={() => setHovered(null)}
                >
                  <title>{describe(day)}</title>
                </rect>
              );
            }),
          )}
        </svg>
        {hovered && (
          <span
            role="tooltip"
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded border border-border bg-background-elevated px-2 py-1 font-mono text-[11px] text-primary-text shadow-lg"
            style={{ left: hovered.x + CELL / 2, top: hovered.y - 4 }}
          >
            {describe(hovered.day)}
          </span>
        )}
      </div>
      <div className="mt-2 flex items-center justify-end gap-1 font-mono text-[10px] text-muted-text" aria-hidden="true">
        Less
        {[0, 1, 2, 3, 4].map((level) => (
          <span key={level} className="h-2.5 w-2.5 rounded-sm" style={{ background: `var(--heat-${level})` }} />
        ))}
        More
      </div>
    </section>
  );
};
