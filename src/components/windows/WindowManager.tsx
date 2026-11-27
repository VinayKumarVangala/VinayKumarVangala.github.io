import { useWindowStore } from '@/stores/windowStore';
import { Window } from './Window';
import { apps, appById } from '@/applications/registry';

export const WindowManager = () => {
  const {
    windows,
    focusedWindowId,
    closeWindow,
    minimizeWindow,
    maximizeWindow,
    restoreWindow,
    focusWindow,
    updatePosition,
    updateDimensions,
  } = useWindowStore((state) => ({
    windows: state.windows,
    focusedWindowId: state.focusedWindowId,
    closeWindow: state.closeWindow,
    minimizeWindow: state.minimizeWindow,
    maximizeWindow: state.maximizeWindow,
    restoreWindow: state.restoreWindow,
    focusWindow: state.focusWindow,
    updatePosition: state.updatePosition,
    updateDimensions: state.updateDimensions,
  }));

  const visibleWindows = windows.filter((w) => w.isOpen && !w.isMinimized);

  const windowsSorted = [...visibleWindows].sort(
    (a, b) =>
      (focusedWindowId === b.windowId ? 1 : 0) - (focusedWindowId === a.windowId ? 1 : 0)
  );

  return (
    <div className="fixed inset-0 z-40">
      {windowsSorted.map((w) => {
        const app = appById.get(w.appId as (typeof apps)[number]['id']);
        if (!app) return null;
        return (
          <Window
            key={w.windowId}
            windowId={w.windowId}
            appId={w.appId}
            lazy={app.lazy}
            title={w.title}
            isOpen={w.isOpen}
            isMinimized={w.isMinimized}
            isMaximized={w.isMaximized}
            isActive={focusedWindowId === w.windowId}
            position={w.position}
            dimensions={w.dimensions}
            zIndex={w.zIndex}
            onClose={() => closeWindow(w.windowId)}
            onMinimize={() => minimizeWindow(w.windowId)}
            onMaximize={() => maximizeWindow(w.windowId)}
            onRestore={() => restoreWindow(w.windowId)}
            onFocus={() => focusWindow(w.windowId)}
            onUpdatePosition={(pos) => updatePosition(w.windowId, pos)}
            onUpdateDimensions={(dims) => updateDimensions(w.windowId, dims)}
          />
        );
      })}
    </div>
  );
};
