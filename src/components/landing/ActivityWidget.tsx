import contributions from '@/generated/contributions.json';
import { openApp } from '@/lib/openApp';
import { Widget, type WidgetMotionProps } from './Widget';

interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface ContributionWeek {
  days: ContributionDay[];
}

const WEEKS_SHOWN = 12;
const LEVEL_FILL = [
  'var(--color-surface-raised)',
  'color-mix(in srgb, var(--color-accent) 30%, var(--color-surface-raised))',
  'color-mix(in srgb, var(--color-accent) 55%, var(--color-surface-raised))',
  'color-mix(in srgb, var(--color-accent) 80%, var(--color-surface-raised))',
  'var(--color-accent)',
];

const weeks = ((contributions as { weeks?: ContributionWeek[] }).weeks ?? []).slice(-WEEKS_SHOWN);
const total = weeks.reduce((sum, w) => sum + w.days.reduce((s, d) => s + d.count, 0), 0);

export const hasActivity = weeks.length > 0;

/** Last twelve weeks of GitHub contributions from the build-time sync. Renders nothing without data. */
export const ActivityWidget = ({ className, style }: WidgetMotionProps) => {
  if (!hasActivity) return null;
  return (
    <Widget label="Activity" className={className} style={style}>
      <button
        type="button"
        onClick={() => openApp('open-source')}
        aria-label={`${total} contributions in the last ${WEEKS_SHOWN} weeks. Open Open Source.`}
        className="-m-1 block rounded-md p-1 hover:bg-surface-raised/60"
      >
        <svg width={WEEKS_SHOWN * 14} height={7 * 14} role="presentation">
          {weeks.map((week, x) =>
            week.days.map((day, y) => (
              <rect key={day.date} x={x * 14} y={y * 14} width={11} height={11} rx={2} fill={LEVEL_FILL[day.level]}>
                <title>{`${day.count} on ${day.date}`}</title>
              </rect>
            )),
          )}
        </svg>
      </button>
      <p className="mt-2 font-mono text-xs text-muted-text">
        {total} contributions · last {WEEKS_SHOWN} weeks
      </p>
    </Widget>
  );
};
