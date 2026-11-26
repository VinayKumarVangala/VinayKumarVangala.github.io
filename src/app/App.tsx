import { useState, useEffect, useRef } from 'react';
import { DesktopShell } from '@/components/desktop/DesktopShell';
import { Dock } from '@/components/dock/Dock';
import { Launcher } from '@/components/launcher/Launcher';
import { WindowManager } from '@/components/windows/WindowManager';
import { useWindowStore } from '@/stores/windowStore';
import { apps } from '@/applications/registry';

export const App = () => {
  const [currentAppTitle, setCurrentAppTitle] = useState<string | undefined>();

  // Structural subscription: only changes when windows are added/removed,
  // NOT when focus/zIndex change. This keeps AppWindow elements mounted
  // so lazy-loaded app content renders instead of going blank.
  const windowIdList = useWindowStore((state) =>
    state.windows.map((w) => w.windowId).sort().join(',')
  );

  // Ref holds the latest window children (lazy-loaded app components).
  // Only rebuilt when windows are added or removed.
  const childrenRef = useRef<Record<string, React.ReactNode>>({});

  useEffect(() => {
    const currentWindows = useWindowStore.getState().windows;
    const children: Record<string, React.ReactNode> = {};
    currentWindows.forEach((w) => {
      const app = apps.find((a) => a.id === w.appId);
      if (!app) return;
      children[w.windowId] = (
        <AppWindow
          key={w.windowId}
          title={w.title}
          lazy={app.lazy}
        />
      );
    });
    childrenRef.current = children;
  }, [windowIdList]);

  const windowChildren = childrenRef.current;

  const handleAppOpen = (appId: string) => {
    const app = apps.find((a) => a.id === appId);
    if (!app) return;
    setCurrentAppTitle(app.title);
    const winId = `win-${appId}`;
    const { openWindow, focusWindow, isOpen } = useWindowStore.getState();
    if (isOpen(appId)) {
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
  };

  return (
    <div className="relative w-full h-full overflow-hidden">
      <DesktopShell currentAppTitle={currentAppTitle} />
      <WindowManager windowChildren={windowChildren} />
      <Dock onAppOpen={handleAppOpen} />
      <Launcher onAppOpen={handleAppOpen} />
    </div>
  );
};

type AppWindowProps = {
  title: string;
  lazy: () => Promise<{ default: React.ComponentType<any> }>;
};

const AppWindow = ({
  title,
  lazy,
}: AppWindowProps) => {
  const [Component, setComponent] = useState<React.ComponentType<any> | null>(null);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    lazy()
      .then((mod) => setComponent(mod.default))
      .catch((err) => setError(err));
  }, [lazy]);

  if (error) {
    return (
      <div className="p-4 text-error">
        Failed to load {title}: {(error as Error).message}
      </div>
    );
  }
  if (!Component) {
    return <div className="p-4 text-muted-text">Loading {title}...</div>;
  }

  return <Component />;
};
