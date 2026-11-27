import { useEffect } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { DesktopShell } from '@/components/desktop/DesktopShell';
import Dock from '@/components/dock/Dock';
import { BottomNav } from '@/components/dock/BottomNav';
import { useIsMobile } from '@/lib/useIsMobile';
import { Launcher } from '@/components/launcher/Launcher';
import { TourLauncher } from '@/components/landing/Tour';
import { WindowManager } from '@/components/windows/WindowManager';
import { useWindowStore } from '@/stores/windowStore';
import { useThemeStore } from '@/stores/themeStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { apps } from '@/applications/registry';
import { openApp } from '@/lib/openApp';
import { useBlogRoute } from '@/applications/blog/blogData';
import { useGlobalShortcuts } from '@/lib/useGlobalShortcuts';

const APP_HASH = /^#\/app\/([^/?#]+)$/;
const BLOG_HASH = /^#\/blog\/([a-z0-9-]+)$/;

const launch = (appId: string) => {
  openApp(appId);
};

const openTerminal = () => launch('terminal');

export const App = () => {
  const isDarkTheme = useThemeStore((s) => s.getTheme().isDark);
  const runningAppIds = useWindowStore(
    useShallow((s) => s.windows.filter((w) => w.isOpen).map((w) => w.appId)),
  );
  const focusedTitle = useWindowStore(
    (s) => s.windows.find((w) => w.windowId === s.focusedWindowId && w.isOpen && !w.isMinimized)?.title,
  );

  const settings = useSettingsStore((s) => s.settings);
  const isMobile = useIsMobile();

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.reducedMotion = String(settings.reducedMotion);
    root.dataset.animation = settings.animationIntensity;
    root.style.setProperty('--scrim-strength', String(settings.scrimStrength));
    root.style.setProperty('--wallpaper-blur', `${settings.wallpaperBlur}px`);
  }, [settings.reducedMotion, settings.animationIntensity, settings.scrimStrength, settings.wallpaperBlur]);

  useEffect(() => {
    const openFromHash = () => {
      const post = window.location.hash.match(BLOG_HASH);
      if (post) {
        useBlogRoute.getState().setSlug(post[1]);
        openApp('blog', window.location.hash);
        return;
      }
      const match = window.location.hash.match(APP_HASH);
      if (match) openApp(match[1]);
    };
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    return () => window.removeEventListener('hashchange', openFromHash);
  }, []);

  useGlobalShortcuts(openTerminal);

  const dockItems = apps.map((app) => ({
    icon: <app.icon className="h-5 w-5" strokeWidth={1.75} />,
    label: app.title,
    active: runningAppIds.includes(app.id),
    onClick: () => launch(app.id),
    dividerBefore: app.id === 'settings',
  }));

  return (
    <div className="relative h-full w-full overflow-hidden">
      <DesktopShell currentAppTitle={focusedTitle} />
      <WindowManager />
      {isMobile && <BottomNav />}
      {!isMobile && settings.dockVisible && (
        <Dock
          items={dockItems}
          theme={isDarkTheme ? 'dark' : 'light'}
          accentColor="var(--color-accent)"
          baseItemSize={settings.dockSize}
          magnification={Math.max(settings.dockSize, settings.dockMagnification)}
          panelHeight={settings.dockSize + 18}
          autoHide={settings.dockAutoHide}
        />
      )}
      <Launcher onAppOpen={launch} />
      <TourLauncher />
    </div>
  );
};
