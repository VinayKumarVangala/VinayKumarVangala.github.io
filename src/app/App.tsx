import { useEffect } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { DesktopShell } from '@/components/desktop/DesktopShell';
import Dock from '@/components/dock/Dock';
import { Launcher } from '@/components/launcher/Launcher';
import { WindowManager } from '@/components/windows/WindowManager';
import { useWindowStore } from '@/stores/windowStore';
import { useThemeStore } from '@/stores/themeStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { apps } from '@/applications/registry';
import { AppIcon } from '@/lib/icons';
import { openApp } from '@/lib/openApp';

const APP_HASH = /^#\/app\/([^/?#]+)$/;

const launch = (appId: string) => {
  if (openApp(appId)) window.history.replaceState(null, '', `#/app/${appId}`);
};

export const App = () => {
  const isDarkTheme = useThemeStore((s) => s.getTheme().isDark);
  const runningAppIds = useWindowStore(
    useShallow((s) => s.windows.filter((w) => w.isOpen).map((w) => w.appId)),
  );
  const focusedTitle = useWindowStore(
    (s) => s.windows.find((w) => w.windowId === s.focusedWindowId && w.isOpen && !w.isMinimized)?.title,
  );

  const reducedMotion = useSettingsStore((s) => s.settings.reducedMotion);
  const dockVisible = useSettingsStore((s) => s.settings.dockVisible);

  useEffect(() => {
    document.documentElement.dataset.reducedMotion = String(reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    const openFromHash = () => {
      const match = window.location.hash.match(APP_HASH);
      if (match) openApp(match[1]);
    };
    openFromHash();
    window.addEventListener('hashchange', openFromHash);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.altKey && e.key.toLowerCase() === 't') {
        e.preventDefault();
        launch('terminal');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('hashchange', openFromHash);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const dockItems = apps.map((app) => ({
    icon: <AppIcon icon={app.icon} className="h-5 w-5" />,
    label: app.title,
    active: runningAppIds.includes(app.id),
    onClick: () => launch(app.id),
    dividerBefore: app.id === 'settings',
  }));

  return (
    <div className="relative h-full w-full overflow-hidden">
      <DesktopShell currentAppTitle={focusedTitle} />
      <WindowManager />
      {dockVisible && <Dock items={dockItems} theme={isDarkTheme ? 'dark' : 'light'} accentColor="var(--color-accent)" />}
      <Launcher onAppOpen={launch} />
    </div>
  );
};
