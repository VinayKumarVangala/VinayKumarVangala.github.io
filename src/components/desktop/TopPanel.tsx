import { useEffect, useState } from 'react';
import { LayoutGrid, Moon, Sun, Github, Settings, PanelBottomClose } from 'lucide-react';
import { useThemeStore } from '@/stores/themeStore';
import { useLauncherStore } from '@/stores/launcherStore';
import { openApp } from '@/lib/openApp';
import { showDesktop } from '@/lib/useGlobalShortcuts';

export interface TopPanelProps {
  currentAppTitle?: string;
}

const useNow = (intervalMs: number) => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
};

const panelButton =
  'flex h-8 w-8 items-center justify-center rounded text-secondary-text transition-colors hover:bg-surface-raised hover:text-primary-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent';

export const TopPanel = ({ currentAppTitle }: TopPanelProps) => {
  const theme = useThemeStore((s) => s.getTheme());
  const setTheme = useThemeStore((s) => s.setTheme);
  const setLauncherOpen = useLauncherStore((s) => s.setOpen);
  const now = useNow(15_000);

  const date = now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  const time = now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  const nextTheme = theme.isDark ? 'mist' : 'obsidian';
  const themeLabel = `Theme: ${theme.label}. Switch to ${nextTheme === 'mist' ? 'Mist' : 'Obsidian'}`;

  return (
    <header className="fixed left-0 right-0 top-0 z-50 flex h-12 items-center justify-between border-b border-border bg-background/85 px-3 backdrop-blur-md">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={() => setLauncherOpen(true)}
          aria-label="Open application launcher"
          title="Applications"
          className={panelButton}
        >
          <LayoutGrid className="h-[18px] w-[18px] text-accent" />
        </button>
        {currentAppTitle && (
          <span className="hidden max-w-[220px] truncate text-[13px] font-semibold text-primary-text sm:inline">
            {currentAppTitle}
          </span>
        )}
      </div>
      <time
        dateTime={now.toISOString()}
        className="absolute left-1/2 -translate-x-1/2 font-mono text-xs tabular-nums text-secondary-text"
      >
        <span className="hidden sm:inline">{date} · </span>
        {time}
      </time>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={showDesktop}
          aria-label="Show desktop (Super+D)"
          title="Show desktop (Super+D)"
          className={panelButton}
        >
          <PanelBottomClose className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setTheme(nextTheme)}
          aria-label={themeLabel}
          title={themeLabel}
          data-theme-state={theme.id}
          className={panelButton}
        >
          {theme.isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>
        <a
          href="https://github.com/VinayKumarVangala"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub profile"
          title="GitHub"
          className={panelButton}
        >
          <Github className="h-4 w-4" />
        </a>
        <button type="button" onClick={() => openApp('settings')} aria-label="Open settings" title="Settings" className={panelButton}>
          <Settings className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
};
