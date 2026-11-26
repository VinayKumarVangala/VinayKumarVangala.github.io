import { useWindowStore } from '@/stores/windowStore';
import { Window } from './Window';

interface WindowManagerProps {
  windowChildren: Record<string, React.ReactNode>;
}

export const WindowManager = ({ windowChildren }: WindowManagerProps) => {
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
  } = useWindowStore();

  // Only render windows that are open and not minimized
  const visibleWindows = windows.filter((w) => w.isOpen && !w.isMinimized);

  // Sort so the focused window is rendered last (on top in DOM)
  const windowsSorted = [...visibleWindows].sort(
    (a, b) =>
      (focusedWindowId === b.windowId ? 1 : 0) -
      (focusedWindowId === a.windowId ? 1 : 0)
  );

  return (
    <div className="fixed inset-0 z-40">
      {windowsSorted.map((w) => (
        <Window
          key={w.windowId}
          windowId={w.windowId}
          appId={w.appId}
          title={w.title}
          children={windowChildren[w.windowId]}
          isOpen={w.isOpen}
          isMinimized={w.isMinimized}
          isMaximized={w.isMaximized}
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
      ))}
    </div>
  );
};
