import { useLauncherStore } from '@/stores/launcherStore';
import { useWindowStore } from '@/stores/windowStore';
import { apps } from '@/applications/registry';
import { Search, ArrowUp, ArrowDown } from 'lucide-react';

export const Launcher = () => {
  const { open, query, highlightedIndex, setOpen, setQuery, setHighlighted } = useLauncherStore();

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
    const app = apps.find((a) => a.id === appId);
    if (!app) return;
    const winId = `win-${appId}`;
    const { openWindow, focusWindow } = useWindowStore.getState();
    if (useWindowStore.getState().isOpen(appId)) {
      focusWindow(winId);
    } else {
      openWindow({
        windowId: winId,
        appId,
        title: app.title,
        position: { x: 200, y: 160 },
        dimensions: { width: 740, height: 560 },
        zIndex: 10,
        isOpen: true,
        isMinimized: false,
        isMaximized: false,
      });
    }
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
      <div className="w-full max-w-md bg-surface-panel border border-border rounded-2xl shadow-2xl flex flex-col">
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
        <div className="max-h-96 overflow-y-auto">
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
                  <span className="w-6 text-center">{app.icon}</span>
                  <div className="flex-1">
                    <div className="font-medium">{app.title}</div>
                    <div className="text-[11px] text-muted-text">{app.description}</div>
                  </div>
                </button>
              );
            })
          )}
        </div>
        <div className="p-3 border-t border-border text-[11px] text-muted-text flex justify-between">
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
