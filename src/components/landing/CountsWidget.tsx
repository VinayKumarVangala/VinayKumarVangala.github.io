import { projects } from '@/data/projects';
import { certifications } from '@/data/certifications';
import { work } from '@/data/work';
import { appById } from '@/applications/registry';
import { CountUp } from '@/components/effects/CountUp';
import { openApp } from '@/lib/openApp';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { cn } from '@/lib/utils';
import type { WidgetMotionProps } from './Widget';

const COUNTS = [
  { value: projects.length, label: 'projects', appId: 'projects' },
  { value: certifications.length, label: 'credentials', appId: 'stack' },
  { value: work.length, label: 'roles', appId: 'experience' },
];

export const CountsWidget = ({ className, style }: WidgetMotionProps) => {
  const reducedMotion = useReducedMotion();
  return (
    <section
      aria-label="At a glance"
      style={style}
      className={cn(
        'grid grid-cols-3 divide-x divide-border/70 rounded-lg border border-border/70 bg-background/70 shadow-[var(--shadow-window)] backdrop-blur-md',
        className,
      )}
    >
      {COUNTS.map(({ value, label, appId }) => {
        const content = (
          <>
            <CountUp to={value} instant={reducedMotion} className="block font-mono text-2xl font-medium tabular-nums text-primary-text" />
            <span className="meta-label">{label}</span>
          </>
        );
        return appById.has(appId) ? (
          <button
            key={label}
            type="button"
            onClick={() => openApp(appId)}
            className="flex flex-col items-start gap-0.5 px-4 py-3 text-left transition-colors first:rounded-l-lg last:rounded-r-lg hover:bg-surface-raised/60"
          >
            {content}
          </button>
        ) : (
          <div key={label} className="flex flex-col items-start gap-0.5 px-4 py-3">
            {content}
          </div>
        );
      })}
    </section>
  );
};
