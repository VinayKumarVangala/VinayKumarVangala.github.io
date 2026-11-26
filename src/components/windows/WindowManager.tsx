import { useWindowStore } from '@/stores/windowStore';
import { Window } from './Window';

interface WindowManagerProps {
  windows: {
    windowId: string;
    title: string;
    children: React.ReactNode;
  }[];
}

export const WindowManager = ({ windows }: WindowManagerProps) => {
  const {
    focusedWindowId,
    closeWindow,
    minimizeWindow,
    maximizeWindow,
    restoreWindow,
    focusWindow,
  } = useWindowStore();

  const windowsSorted = [...windows].sort(
    (a, b) =>
      (focusedWindowId === b.windowId ? 1 : 0) - (focusedWindowId === a.windowId ? 1 : 0)
  );

  return (
    <div className="pointer-events-none fixed inset-0 z-40">
      {windowsSorted.map((w) => (
        <Window
          key={w.windowId}
          windowId={w.windowId}
          title={w.title}
          children={w.children}
          isOpen={true}
          isMinimized={false}
          isMaximized={false}
          onClose={() => closeWindow(w.windowId)}
          onMinimize={() => minimizeWindow(w.windowId)}
          onMaximize={() => maximizeWindow(w.windowId)}
          onRestore={() => restoreWindow(w.windowId)}
          onFocus={() => focusWindow(w.windowId)}
        />
      ))}
    </div>
  );
};
