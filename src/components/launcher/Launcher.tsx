import { useLauncherStore } from '@/stores/launcherStore';
import { apps } from '@/applications/registry';
import { AppIcon } from '@/lib/icons';
import { Search, ArrowUp, ArrowDown } from 'lucide-react';

export interface LauncherProps {
  onAppOpen: (appId: string) => void;
}

export const Launcher = ({ onAppOpen }: LauncherProps) => {
  const { open, query, highlightedIndex, setOpen, setQuery, setHighlighted } =
    useLauncherStore();

  if (!open) return null;

  const results = apps.filter((app) => {
    const q = query.toLowerCase();
    return (
      app.title.toLowerCase().includes(q) ||
      app.description.toLowerCase().includes(q) ||
      app.alias.some((a) => a.toLowerCase().includes(q))
    );
  });

  const handleSelect = (appId: string) => {
    onAppOpen(appId);
    setOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (e.key === 'Enter') {
      const selected = results[highlightedIndex];
      if (selected) handleSelect(selected.id);
      setOpen(false);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlighted((highlightedIndex + 1) % results.length);
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlighted((highlightedIndex - 1 + results.length) % results.length);
      return;
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      onKeyDown={handleKeyDown}
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div className="w-full max-w-md bg-surface-panel/96 backdrop-blur-sm border border-border rounded-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.7)] flex flex-col">
        <div className="p-4 border-b border-border flex items-center gap-2">
          <Search className="w-5 h-5 text-accent" />
          <input
            className="flex-1 bg-transparent text-primary-text outline-none"
            placeholder="Search applications..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
        </div>
        <div className="max-h-96 overflow-y-auto bg-surface-panel/50">
          {results.length === 0 ? (
            <div className="p-6 text-center text-muted-text">
              No results found for "{query}"
            </div>
          ) : (
            results.map((app, i) => {
              const isHighlighted = i === highlightedIndex;
              return (
                <button
                  key={app.id}
                  onClick={() => handleSelect(app.id)}
                  className={`flex items-center gap-3 px-4 py-3 text-sm transition-colors ${
                    isHighlighted
                      ? 'bg-accent text-[#101312]'
                      : 'hover:bg-surface-raised'
                  }`}
                >
                  <span className="w-6 text-center">
                    <AppIcon icon={app.icon} className="w-5 h-5" />
                  </span>
                  <div className="flex-1">
                    <div className="font-medium">{app.title}</div>
                    <div className="text-[11px] text-muted-text">{app.description}</div>
                  </div>
                </button>
              );
            })
          )}
        </div>
        <div className="p-3 border-t border-border bg-surface-panel/50 text-[11px] text-muted-text flex justify-between">
          <span>
            <ArrowUp className="w-3 h-3 mr-1 inline" /> /
            <ArrowDown className="w-3 h-3 mr-1 inline" /> navigate
          </span>
          <span>
            Enter to open
          </span>
        </div>
      </div>
    </div>
  );
};
