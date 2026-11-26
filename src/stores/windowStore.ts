import { create } from 'zustand';
import { WindowState } from '@/types';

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
  updatePosition: (windowId: string, position: { x: number; y: number }) => void;
  updateDimensions: (windowId: string, dimensions: { width: number; height: number }) => void;
  getWindow: (windowId: string) => WindowState | undefined;
  isOpen: (appId: string) => boolean;
};

export const useWindowStore = create<WindowStore>((set, get) => ({
  windows: [],
  focusedWindowId: null,
  zIndexCounter: 10,

  openWindow: (window) =>
    set((state) => {
      const existing = state.windows.find((w) => w.windowId === window.windowId);
      if (existing && !existing.isOpen) {
        return {
          windows: state.windows.map((w) =>
            w.windowId === window.windowId
              ? { ...w, isOpen: true, isMinimized: false, zIndex: state.zIndexCounter + 1 }
              : w
          ),
          focusedWindowId: window.windowId,
          zIndexCounter: state.zIndexCounter + 1,
        };
      }
      if (existing) {
        return {
          focusedWindowId: window.windowId,
          windows: state.windows.map((w) =>
            w.windowId === window.windowId
              ? { ...w, zIndex: state.zIndexCounter + 1 }
              : w
          ),
          zIndexCounter: state.zIndexCounter + 1,
        };
      }
      return {
        windows: [...state.windows, { ...window, zIndex: state.zIndexCounter + 1 }],
        focusedWindowId: window.windowId,
        zIndexCounter: state.zIndexCounter + 1,
      };
    }),

  closeWindow: (windowId) =>
    set((state) => ({
      windows: state.windows.map((w) =>
        w.windowId === windowId ? { ...w, isOpen: false, isMinimized: false } : w
      ),
      focusedWindowId: state.focusedWindowId === windowId ? null : state.focusedWindowId,
    })),

  minimizeWindow: (windowId) =>
    set((state) => ({
      windows: state.windows.map((w) =>
        w.windowId === windowId ? { ...w, isMinimized: true, isMaximized: false } : w
      ),
      focusedWindowId: state.focusedWindowId === windowId ? null : state.focusedWindowId,
    })),

  restoreWindow: (windowId) =>
    set((state) => ({
      windows: state.windows.map((w) =>
        w.windowId === windowId
          ? {
              ...w,
              isMinimized: false,
              isOpen: true,
              dimensions: w.previousDimensions ?? w.dimensions,
            }
          : w
      ),
      focusedWindowId: windowId,
    })),

  maximizeWindow: (windowId) =>
    set((state) => ({
      windows: state.windows.map((w) =>
        w.windowId === windowId
          ? {
              ...w,
              isMaximized: true,
              isMinimized: false,
              previousDimensions: w.dimensions,
            }
          : w
      ),
      focusedWindowId: windowId,
    })),

  focusWindow: (windowId) =>
    set((state) => {
      const win = state.windows.find((w) => w.windowId === windowId);
      if (!win) return state;
      return {
        focusedWindowId: windowId,
        windows: state.windows.map((w) =>
          w.windowId === windowId ? { ...w, zIndex: state.zIndexCounter + 1 } : w
        ),
        zIndexCounter: state.zIndexCounter + 1,
      };
    }),

  updatePosition: (windowId, position) =>
    set((state) => ({
      windows: state.windows.map((w) =>
        w.windowId === windowId ? { ...w, position, isMaximized: false } : w
      ),
    })),

  updateDimensions: (windowId, dimensions) =>
    set((state) => ({
      windows: state.windows.map((w) =>
        w.windowId === windowId ? { ...w, dimensions, isMaximized: false } : w
      ),
    })),

  getWindow: (windowId) => get().windows.find((w) => w.windowId === windowId),

  isOpen: (appId) =>
    get().windows.some((w) => w.appId === appId && w.isOpen && !w.isMinimized),
}));
