import { create } from 'zustand';
import type { WindowState } from '@/types';
import { clampRect, isMobileViewport, type Rect, type Viewport } from '@/lib/windowGeometry';

type WindowStore = {
  windows: WindowState[];
  focusedWindowId: string | null;
  zIndexCounter: number;
  openWindow: (window: WindowState) => void;
  closeWindow: (windowId: string) => void;
  minimizeWindow: (windowId: string) => void;
  restoreWindow: (windowId: string) => void;
  maximizeWindow: (windowId: string) => void;
  focusWindow: (windowId: string) => void;
  setWindowRect: (windowId: string, rect: Rect) => void;
  clampAll: (viewport: Viewport) => void;
  minimizeAll: () => void;
  getWindow: (windowId: string) => WindowState | undefined;
  isOpen: (appId: string) => boolean;
};

const update = (windows: WindowState[], windowId: string, patch: (w: WindowState) => Partial<WindowState>) =>
  windows.map((w) => (w.windowId === windowId ? { ...w, ...patch(w) } : w));

export const useWindowStore = create<WindowStore>((set, get) => ({
  windows: [],
  focusedWindowId: null,
  zIndexCounter: 10,

  openWindow: (window) =>
    set((state) => {
      const zIndex = state.zIndexCounter + 1;
      const existing = state.windows.find((w) => w.windowId === window.windowId);
      const windows = existing
        ? update(state.windows, window.windowId, (w) => ({
            isOpen: true,
            isMinimized: false,
            zIndex,
            ...(w.isOpen ? {} : { position: window.position, dimensions: window.dimensions, isMaximized: window.isMaximized }),
          }))
        : [...state.windows, { ...window, zIndex }];
      return { windows, focusedWindowId: window.windowId, zIndexCounter: zIndex };
    }),

  closeWindow: (windowId) =>
    set((state) => ({
      windows: update(state.windows, windowId, () => ({ isOpen: false, isMinimized: false })),
      focusedWindowId: state.focusedWindowId === windowId ? null : state.focusedWindowId,
    })),

  minimizeWindow: (windowId) =>
    set((state) => ({
      windows: update(state.windows, windowId, () => ({ isMinimized: true })),
      focusedWindowId: state.focusedWindowId === windowId ? null : state.focusedWindowId,
    })),

  restoreWindow: (windowId) =>
    set((state) => {
      const zIndex = state.zIndexCounter + 1;
      return {
        windows: update(state.windows, windowId, (w) =>
          w.isMinimized
            ? { isMinimized: false, isOpen: true, zIndex }
            : {
                isMaximized: false,
                position: w.previousPosition ?? w.position,
                dimensions: w.previousDimensions ?? w.dimensions,
                zIndex,
              },
        ),
        focusedWindowId: windowId,
        zIndexCounter: zIndex,
      };
    }),

  maximizeWindow: (windowId) =>
    set((state) => ({
      windows: update(state.windows, windowId, (w) => ({
        isMaximized: true,
        isMinimized: false,
        previousPosition: w.position,
        previousDimensions: w.dimensions,
      })),
      focusedWindowId: windowId,
    })),

  focusWindow: (windowId) =>
    set((state) => {
      const win = state.windows.find((w) => w.windowId === windowId);
      if (!win) return state;
      if (state.focusedWindowId === windowId && win.zIndex === state.zIndexCounter) return state;
      const zIndex = state.zIndexCounter + 1;
      return {
        focusedWindowId: windowId,
        windows: update(state.windows, windowId, () => ({ zIndex })),
        zIndexCounter: zIndex,
      };
    }),

  setWindowRect: (windowId, rect) =>
    set((state) => ({
      windows: update(state.windows, windowId, () => ({
        position: { x: rect.x, y: rect.y },
        dimensions: { width: rect.width, height: rect.height },
        isMaximized: false,
      })),
    })),

  clampAll: (viewport) =>
    set((state) => ({
      windows: state.windows.map((w) => {
        const rect = clampRect({ ...w.position, ...w.dimensions }, viewport);
        return {
          ...w,
          position: { x: rect.x, y: rect.y },
          dimensions: { width: rect.width, height: rect.height },
          isMaximized: isMobileViewport(viewport) ? true : w.isMaximized,
        };
      }),
    })),

  minimizeAll: () =>
    set((state) => ({
      windows: state.windows.map((w) => (w.isOpen ? { ...w, isMinimized: true } : w)),
      focusedWindowId: null,
    })),

  getWindow: (windowId) => get().windows.find((w) => w.windowId === windowId),

  isOpen: (appId) => get().windows.some((w) => w.appId === appId && w.isOpen && !w.isMinimized),
}));
