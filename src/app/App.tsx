import { useState, useEffect } from 'react';
import { DesktopShell } from '@/components/desktop/DesktopShell';
import { Dock } from '@/components/dock/Dock';
import { Launcher } from '@/components/launcher/Launcher';
import { WindowManager } from '@/components/windows/WindowManager';
import { useWindowStore } from '@/stores/windowStore';

type OpenWindow = {
  windowId: string;
  appId: string;
  title: string;
  lazy: () => Promise<{ default: React.ComponentType<any> }>;
};

export const App = () => {
  const [currentAppTitle] = useState<string | undefined>();
  const [openWindows] = useState<OpenWindow[]>([]);

  const windowComponents = openWindows.map((w) => ({
    windowId: w.windowId,
    appId: w.appId,
    title: w.title,
    children: (
      <AppWindow
        key={w.windowId}
        windowId={w.windowId}
        title={w.title}
        lazy={w.lazy}
      />
    ),
  }));

  return (
    <div className="relative w-full h-full overflow-hidden">
      <DesktopShell currentAppTitle={currentAppTitle} />
      <WindowManager windows={windowComponents} />
      <Dock />
      <Launcher />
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
