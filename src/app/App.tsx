import { useState, useEffect } from 'react';
import { DesktopShell } from '@/components/desktop/DesktopShell';
import { Dock } from '@/components/dock/Dock';
import { Launcher } from '@/components/launcher/Launcher';
import { WindowManager } from '@/components/windows/WindowManager';
import { useWindowStore } from '@/stores/windowStore';
import { apps } from '@/applications/registry';

export const App = () => {
  const [currentAppTitle, setCurrentAppTitle] = useState<string | undefined>();
  const { windows } = useWindowStore();

  const windowComponents = windows
    .map((w) => {
      const app = apps.find((a) => a.id === w.appId);
      if (!app) return null;
      return {
        windowId: w.windowId,
        title: w.title,
        children: (
          <AppWindow
            key={w.windowId}
            windowId={w.windowId}
            title={w.title}
            lazy={app.lazy}
          />
        ),
      };
    })
    .filter(Boolean) as {
    windowId: string;
    title: string;
    children: React.ReactNode;
  }[];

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
      <WindowManager windows={windowComponents} />
      <Dock onAppOpen={handleAppOpen} />
      <Launcher onAppOpen={handleAppOpen} />
    </div>
  );
};

type AppWindowProps = {
  windowId: string;
  title: string;
  lazy: () => Promise<{ default: React.ComponentType<any> }>;
};

const AppWindow = ({
  windowId,
  title,
  lazy,
}: AppWindowProps) => {
  const [Component, setComponent] = useState<React.ComponentType<any> | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const { focusWindow } = useWindowStore.getState();

  useEffect(() => {
    focusWindow(windowId);
    lazy()
      .then((mod) => setComponent(mod.default))
      .catch((err) => setError(err));
  }, [lazy, windowId, focusWindow]);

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
