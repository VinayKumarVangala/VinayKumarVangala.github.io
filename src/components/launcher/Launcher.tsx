import { useEffect, useRef } from 'react';
import { Search } from 'lucide-react';
import { useLauncherStore } from '@/stores/launcherStore';
import { apps } from '@/applications/registry';
import { cn } from '@/lib/utils';

export interface LauncherProps {
  onAppOpen: (appId: string) => void;
}

const matches = (query: string) => {
  const q = query.trim().toLowerCase();
  if (!q) return apps;
  return apps.filter(
    (app) =>
      app.title.toLowerCase().includes(q) ||
      app.description.toLowerCase().includes(q) ||
      app.alias.some((a) => a.includes(q)),
  );
};

export const Launcher = ({ onAppOpen }: LauncherProps) => {
  const open = useLauncherStore((s) => s.open);
  const query = useLauncherStore((s) => s.query);
  const highlightedIndex = useLauncherStore((s) => s.highlightedIndex);
  const { setOpen, setQuery, setHighlighted } = useLauncherStore.getState();
  const listRef = useRef<HTMLUListElement>(null);

  const results = matches(query);

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [highlightedIndex]);

  if (!open) return null;

  const select = (appId: string) => {
    setOpen(false);
    onAppOpen(appId);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const selected = results[highlightedIndex];
      if (selected) select(selected.id);
    } else if (e.key === 'ArrowDown' && results.length) {
      e.preventDefault();
      setHighlighted((highlightedIndex + 1) % results.length);
    } else if (e.key === 'ArrowUp' && results.length) {
      e.preventDefault();
      setHighlighted((highlightedIndex - 1 + results.length) % results.length);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center bg-background/40 px-4 pt-[14vh] backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Application launcher"
        onKeyDown={onKeyDown}
        className="flex w-full max-w-lg flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-[var(--shadow-window)]"
      >
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Search className="h-4 w-4 shrink-0 text-muted-text" aria-hidden="true" />
          <input
            className="h-12 flex-1 bg-transparent text-[15px] text-primary-text outline-none placeholder:text-muted-text"
            placeholder="Search applications..."
            aria-label="Search applications"
            aria-controls="launcher-results"
            aria-activedescendant={results[highlightedIndex] ? `launcher-${results[highlightedIndex].id}` : undefined}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
        </div>
        <ul ref={listRef} id="launcher-results" role="listbox" aria-label="Applications" tabIndex={0} className="max-h-[360px] overflow-y-auto p-1.5">
          {results.length === 0 ? (
            <li className="px-3 py-6 text-center text-sm text-muted-text">No app matches "{query}"</li>
          ) : (
            results.map((app, i) => {
              const highlighted = i === highlightedIndex;
              return (
                <li
                  key={app.id}
                  id={`launcher-${app.id}`}
                  role="option"
                  aria-selected={highlighted}
                  onMouseMove={() => !highlighted && setHighlighted(i)}
                  onClick={() => select(app.id)}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 rounded-md px-3 py-2',
                    highlighted ? 'bg-surface-raised' : 'hover:bg-surface-raised/60',
                  )}
                >
                  <span
                    className={cn(
                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-md border',
                      highlighted ? 'border-accent/50 text-accent' : 'border-border text-secondary-text',
                    )}
                  >
                    <app.icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-primary-text">{app.title}</span>
                    <span className="block truncate text-[13px] text-muted-text">{app.description}</span>
                  </span>
                </li>
              );
            })
          )}
        </ul>
        <div className="flex justify-between border-t border-border px-4 py-2 font-mono text-[11px] text-muted-text">
          <span>
            <kbd>Up</kbd> <kbd>Down</kbd> to move, <kbd>Enter</kbd> to open
          </span>
          <span>
            <kbd>Esc</kbd> to close
          </span>
        </div>
      </div>
    </div>
  );
};
