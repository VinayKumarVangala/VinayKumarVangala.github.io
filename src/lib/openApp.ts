import { appById } from '@/applications/registry';
import { useWindowStore } from '@/stores/windowStore';
import { currentViewport, defaultWindowRect, isMobileViewport } from '@/lib/windowGeometry';

export const windowIdFor = (appId: string) => `win-${appId}`;

/**
 * Opens an app window, or brings it forward if it is already open, and records it in the
 * URL hash (#/app/<id> unless a deeper `hash` such as #/blog/<slug> is given).
 * Returns false for unknown or disabled apps.
 */
export const openApp = (appId: string, hash = `#/app/${appId}`): boolean => {
  const app = appById.get(appId);
  if (!app) return false;

  const store = useWindowStore.getState();
  const windowId = windowIdFor(appId);
  const existing = store.getWindow(windowId);
  if (typeof window !== 'undefined' && window.location.hash !== hash) window.history.replaceState(null, '', hash);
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
