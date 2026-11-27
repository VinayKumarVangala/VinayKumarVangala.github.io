import { useEffect, useState } from 'react';
import { DesktopShell } from '@/components/desktop/DesktopShell';
import Dock from '@/components/dock/Dock';
import { Launcher } from '@/components/launcher/Launcher';
import { WindowManager } from '@/components/windows/WindowManager';
import { useWindowStore } from '@/stores/windowStore';
import { useThemeStore } from '@/stores/themeStore';
import { useDockStore } from '@/stores/dockStore';
import { apps, appById } from '@/applications/registry';
import { AppIcon } from '@/lib/icons';

const surfaceVars: Record<string, string> = {
  '--surface-bg': 'surfaceBg',
  '--surface-elevated': 'surfaceElevated',
  '--surface-panel': 'surfacePanel',
  '--surface-raised': 'surfaceRaised',
  '--border': 'border',
  '--accent': 'accent',
  '--accent-hover': 'accentHover',
  '--text-primary': 'textPrimary',
  '--text-secondary': 'textSecondary',
  '--text-muted': 'textMuted',
  '--shadow': 'shadow',
};

export const App = () => {
  const themeId = useThemeStore((state) => state.themeId);

  useEffect(() => {
    const theme = useThemeStore.getState().getTheme();
    const root = document.documentElement;
    for (const [cssVar, key] of Object.entries(surfaceVars)) {
      root.style.setProperty(cssVar, theme[key as keyof typeof theme]);
    }
  }, [themeId]);

  const [currentAppTitle, setCurrentAppTitle] = useState<string | undefined>();

  const handleAppOpen = (appId: string) => {
    const app = appById.get(appId as (typeof apps)[number]['id']);
    if (!app) return;
    setCurrentAppTitle(app.title);
    const winId = `win-${appId}`;
    const { openWindow, focusWindow, isOpen } = useWindowStore.getState();
    if (isOpen(appId)) {
      focusWindow(winId);
      return;
    }
    const mobile = window.innerWidth < 768;
    const openCount = useWindowStore
      .getState()
      .windows.filter((w) => w.isOpen && !w.isMinimized).length;
    const isHome = appId === 'home';
    const widthPercent = isHome ? 0.78 : 0.70;
    const heightPercent = isHome ? 0.78 : 0.75;
    const cascadeOffset = 28;
    const offset = openCount * cascadeOffset;
    const width = mobile
      ? window.innerWidth
      : Math.max(480, Math.min(960, Math.floor(window.innerWidth * widthPercent)));
    const height = mobile
      ? window.innerHeight
      : Math.max(360, Math.min(720, Math.floor(window.innerHeight * heightPercent)));
    const panelHeight = 48;
    const dockBuffer = 80;
    const workspaceWidth = window.innerWidth;
    const workspaceHeight = window.innerHeight - panelHeight - dockBuffer;
    const centeredX = Math.max(24, Math.floor((workspaceWidth - width) / 2));
    const centeredY = Math.max(panelHeight + 12, Math.floor((workspaceHeight - height) / 2) + panelHeight);
    const x = mobile
      ? 0
      : Math.min(centeredX + offset, Math.max(24, window.innerWidth - width - 24));
    const y = mobile
      ? 0
      : Math.min(centeredY + offset, Math.max(panelHeight + 12, window.innerHeight - height - dockBuffer));
    openWindow({
      windowId: winId,
      appId,
      title: app.title,
      position: { x, y },
      dimensions: { width, height },
      zIndex: 10,
      isOpen: true,
      isMinimized: false,
      isMaximized: mobile,
    });
    window.location.hash = `#/app/${appId}`;
  };

  useEffect(() => {
    const openFromHash = () => {
      const match = window.location.hash.match(/^#\/app\/([^/?#]+)$/);
      if (match) {
        handleAppOpen(match[1]);
      }
    };
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.altKey && e.key === 't') {
        e.preventDefault();
        handleAppOpen('terminal');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('hashchange', openFromHash);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const { activeAppId } = useDockStore((state) => ({ activeAppId: state.activeAppId }));

  const dockItems = apps.map((app) => ({
    icon: <AppIcon icon={app.icon} className="w-5 h-5" />,
    label: app.title,
    active: activeAppId === app.id,
    onClick: () => handleAppOpen(app.id),
    dividerBefore: app.id === 'settings',
  }));

  return (
    <div className="relative w-full h-full overflow-hidden">
      <DesktopShell currentAppTitle={currentAppTitle} />
      <WindowManager />
      <Dock items={dockItems} />
      <Launcher onAppOpen={handleAppOpen} />
    </div>
  );
};
