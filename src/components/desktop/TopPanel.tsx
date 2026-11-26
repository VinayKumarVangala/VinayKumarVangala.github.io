import { LayoutDashboard, Moon, Sun, Github, Settings } from 'lucide-react';
import { useThemeStore } from '@/stores/themeStore';
import { useLauncherStore } from '@/stores/launcherStore';

export interface TopPanelProps {
  currentAppTitle?: string;
  onLauncherClick?: () => void;
}

export const TopPanel = ({ currentAppTitle, onLauncherClick }: TopPanelProps) => {
  const { themeId, setTheme } = useThemeStore();
  const { setOpen: setLauncherOpen } = useLauncherStore();

  const now = new Date();
  const dateString = now.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  const timeString = now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });

  const isDark = themeId === 'obsidian' || themeId === 'neon';

  return (
    <header className="fixed top-0 left-0 right-0 h-12 z-50 border-b border-border bg-surface-bg/90 backdrop-blur-md flex items-center justify-between px-4">
      <div className="flex items-center gap-3">
        <button
          onClick={() => {
            setLauncherOpen(true);
            onLauncherClick?.();
          }}
          aria-label="Open application launcher"
          className="p-2 rounded-md hover:bg-surface-raised transition-colors"
        >
          <LayoutDashboard className="w-5 h-5 text-accent" />
        </button>
        {currentAppTitle && (
          <span className="text-xs text-muted-text truncate max-w-[200px]">
            {currentAppTitle}
          </span>
        )}
      </div>
      <div className="flex items-center gap-2 text-xs font-mono text-muted-text">
        <span>{dateString}</span>
        <span className="mx-1">·</span>
        <span>{timeString}</span>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={() => setTheme(themeId === 'obsidian' ? 'mist' : 'obsidian')}
          aria-label="Switch theme"
          title="Switch theme"
          className="p-2 rounded-md hover:bg-surface-raised transition-colors"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
        <a
          href="https://github.com/VinayKumarVangala"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub profile"
          title="GitHub"
          className="p-2 rounded-md hover:bg-surface-raised transition-colors"
        >
          <Github className="w-4 h-4" />
        </a>
        <button
          onClick={() => setLauncherOpen(true)}
          aria-label="Open settings"
          title="Settings"
          className="p-2 rounded-md hover:bg-surface-raised transition-colors"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
