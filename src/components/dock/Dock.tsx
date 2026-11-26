import { useDockStore } from '@/stores/dockStore';
import { apps } from '@/applications/registry';
import { DockItem } from './DockItem';

export interface DockProps {
  onAppOpen: (appId: string) => void;
}

export const Dock = ({ onAppOpen }: DockProps) => {
  const { activeAppId, visible, setActiveApp, isMinimized } = useDockStore();

  const handleItemClick = (id: string) => {
    onAppOpen(id);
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
