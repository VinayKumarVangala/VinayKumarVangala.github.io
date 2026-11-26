import { useDockStore } from '@/stores/dockStore';
import { useWindowStore } from '@/stores/windowStore';
import { apps } from '@/applications/registry';
import { DockItem } from './DockItem';

export const Dock = () => {
  const { activeAppId, visible, setActiveApp, isMinimized } = useDockStore();
  const { openWindow, focusWindow } = useWindowStore();

  const handleItemClick = (id: string) => {
    const app = apps.find((a) => a.id === id);
    if (!app) return;
    if (useWindowStore.getState().isOpen(id)) {
      focusWindow(`win-${id}`);
    } else {
      openWindow({
        windowId: `win-${id}`,
        appId: id,
        title: app.title,
        position: { x: 200, y: 160 },
        dimensions: { width: 740, height: 560 },
        zIndex: 10,
        isOpen: true,
        isMinimized: false,
        isMaximized: false,
      });
    }
    setActiveApp(id);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] flex items-end gap-3 px-4 pb-2">
      {apps.map((app) => {
        const isActive = activeAppId === app.id;
        const isMin = isMinimized(app.id);
        return (
          <DockItem
            key={app.id}
            app={app}
            isActive={isActive}
            isMinimized={isMin}
            onClick={() => handleItemClick(app.id)}
          />
        );
      })}
    </div>
  );
};
