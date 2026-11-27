import { work } from '@/data/work';
import { OrgLogo } from '@/components/shared/OrgLogo';
import { parseYearMonth } from '@/lib/dates';
import { cn } from '@/lib/utils';

const chronological = [...work].reverse();

/** Narrow-window stand-in for the career chart: work entries as a row of logos, oldest first. */
export const CompactStrip = ({ selectedId, onSelect }: { selectedId: string | null; onSelect: (id: string) => void }) => (
  <nav aria-label="Career at a glance" className="px-4 pt-4">
    <ol className="flex gap-1 overflow-x-auto pb-1">
      {chronological.map((entry, i) => (
        <li key={entry.id} className="flex items-center gap-1">
          {i > 0 && <span aria-hidden="true" className="h-px w-3 shrink-0 bg-border" />}
          <button
            type="button"
            aria-label={`${entry.role}, ${entry.organization}`}
            aria-pressed={selectedId === entry.id}
            onClick={() => onSelect(entry.id)}
            className={cn(
              'flex w-16 shrink-0 flex-col items-center gap-1 rounded-md border p-1.5 transition-colors',
              selectedId === entry.id ? 'border-accent bg-accent/10' : 'border-transparent hover:bg-surface-raised',
            )}
          >
            <OrgLogo slug={entry.orgSlug} size={32} />
            <span className="font-mono text-[11px] tabular-nums text-muted-text">{parseYearMonth(entry.start).year}</span>
          </button>
        </li>
      ))}
    </ol>
  </nav>
);
