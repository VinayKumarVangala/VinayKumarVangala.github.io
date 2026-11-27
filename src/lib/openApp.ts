import { appById, type AppId } from '@/applications/registry';
import { useWindowStore } from '@/stores/windowStore';
import { currentViewport, defaultWindowRect, isMobileViewport } from '@/lib/windowGeometry';

export const windowIdFor = (appId: string) => `win-${appId}`;

/** Opens an app window, or brings it forward if it is already open. Returns false for unknown apps. */
export const openApp = (appId: string): boolean => {
  const app = appById.get(appId as AppId);
  if (!app) return false;

  const store = useWindowStore.getState();
  const windowId = windowIdFor(appId);
  const existing = store.getWindow(windowId);
  if (existing?.isOpen && !existing.isMinimized) {
    store.focusWindow(windowId);
    return true;
  }

  const viewport = currentViewport();
  const openCount = store.windows.filter((w) => w.isOpen && !w.isMinimized).length;
  const rect = defaultWindowRect(viewport, openCount);
  store.openWindow({
    windowId,
    appId,
    title: app.title,
    position: { x: rect.x, y: rect.y },
    dimensions: { width: rect.width, height: rect.height },
    zIndex: 0,
    isOpen: true,
    isMinimized: false,
    isMaximized: isMobileViewport(viewport),
  });
  return true;
};
