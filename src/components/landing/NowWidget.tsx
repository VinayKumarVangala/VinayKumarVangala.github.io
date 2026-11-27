import { currentRole } from '@/data/work';
import { education } from '@/data/education';
import { OrgLogo } from '@/components/shared/OrgLogo';
import { formatMonth, parseYearMonth } from '@/lib/dates';
import { openApp } from '@/lib/openApp';
import { Widget, type WidgetMotionProps } from './Widget';

const degree = education.find((e) => e.status === 'in-progress');

export const NowWidget = ({ className, style }: WidgetMotionProps) => (
  <Widget label="Now" className={className} style={style}>
    <button
      type="button"
      onClick={() => openApp('experience')}
      className="-m-2 flex w-[calc(100%+16px)] items-center gap-3 rounded-md p-2 text-left transition-colors hover:bg-surface-raised/60"
    >
      <OrgLogo slug={currentRole.orgSlug} size={44} />
      <span className="min-w-0">
        <span className="block text-[15px] font-semibold text-primary-text">{currentRole.role}</span>
        <span className="block truncate text-sm text-secondary-text">{currentRole.organization}</span>
        <span className="block font-mono text-xs text-muted-text">since {formatMonth(currentRole.start)}</span>
      </span>
    </button>
    {degree && (
      <p className="mt-3 border-t border-border/70 pt-3 text-sm text-secondary-text">
        B.Tech AIML, SNIST
        <span className="font-mono text-xs text-muted-text"> · expected {parseYearMonth(degree.end).year}</span>
      </p>
    )}
  </Widget>
);
