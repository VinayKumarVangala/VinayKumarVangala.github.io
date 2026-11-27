import { describe, it, expect, beforeEach } from 'vitest';
import { useWindowStore } from './windowStore';
import { act } from 'react';

const baseWindow = {
  windowId: 'win-home',
  appId: 'home',
  title: 'Home',
  position: { x: 100, y: 100 },
  dimensions: { width: 700, height: 500 },
  zIndex: 10,
  isOpen: true,
  isMinimized: false,
  isMaximized: false,
};

function resetStore() {
  useWindowStore.setState({
    windows: [],
    focusedWindowId: null,
    zIndexCounter: 10,
  });
}

function get() {
  return useWindowStore.getState();
}

describe('Window Store', () => {
  beforeEach(resetStore);

  it('opens a new window and focuses it', () => {
    const { openWindow } = get();
    act(() => {
      openWindow(baseWindow);
    });
    const s = get();
    expect(s.windows).toHaveLength(1);
    expect(s.windows[0].isOpen).toBe(true);
    expect(s.focusedWindowId).toBe('win-home');
  });

  it('does not duplicate an already-open window', () => {
    const { openWindow } = get();
    act(() => {
      openWindow(baseWindow);
      openWindow(baseWindow);
    });
    const s = get();
    expect(s.windows).toHaveLength(1);
  });

  it('focuses an existing window on re-open', () => {
    const { openWindow } = get();
    act(() => {
      openWindow(baseWindow);
      openWindow(baseWindow);
    });
    const s = get();
    expect(s.focusedWindowId).toBe('win-home');
  });

  it('closes a window', () => {
    const { openWindow, closeWindow } = get();
    act(() => {
      openWindow(baseWindow);
      closeWindow('win-home');
    });
    const s = get();
    const w = s.windows[0];
    expect(w.isOpen).toBe(false);
  });

  it('minimizes and restores a window', () => {
    const { openWindow, minimizeWindow, restoreWindow } = get();
    act(() => {
      openWindow(baseWindow);
      minimizeWindow('win-home');
    });
    expect(get().windows[0].isMinimized).toBe(true);
    act(() => {
      restoreWindow('win-home');
    });
    const s = get();
    expect(s.windows[0].isMinimized).toBe(false);
    expect(s.windows[0].isOpen).toBe(true);
  });

  it('maximizes and records previous dimensions', () => {
    const { openWindow, maximizeWindow } = get();
    act(() => {
      openWindow(baseWindow);
      maximizeWindow('win-home');
    });
    const s = get();
    expect(s.windows[0].isMaximized).toBe(true);
    expect(s.windows[0].previousDimensions).toEqual({
      width: 700,
      height: 500,
    });
  });

  it('reports open state for an appId', () => {
    const { openWindow, isOpen } = get();
    expect(isOpen('home')).toBe(false);
    act(() => {
      openWindow(baseWindow);
    });
    expect(get().isOpen('home')).toBe(true);
  });

  it('raises a background window above the others on focus', () => {
    act(() => {
      get().openWindow(baseWindow);
      get().openWindow({ ...baseWindow, windowId: 'win-about', appId: 'about' });
    });
    const aboutZ = get().getWindow('win-about')!.zIndex;
    act(() => {
      get().focusWindow('win-home');
    });
    expect(get().getWindow('win-home')!.zIndex).toBeGreaterThan(aboutZ);
  });

  it('re-opening a minimized window brings it back', () => {
    act(() => {
      get().openWindow(baseWindow);
      get().minimizeWindow('win-home');
      get().openWindow(baseWindow);
    });
    expect(get().windows[0].isMinimized).toBe(false);
    expect(get().focusedWindowId).toBe('win-home');
  });

  it('restoring a maximized window returns its previous rect', () => {
    act(() => {
      get().openWindow(baseWindow);
      get().maximizeWindow('win-home');
      get().restoreWindow('win-home');
    });
    const w = get().windows[0];
    expect(w.isMaximized).toBe(false);
    expect(w.position).toEqual({ x: 100, y: 100 });
    expect(w.dimensions).toEqual({ width: 700, height: 500 });
  });

  it('clampAll pulls windows back inside a smaller viewport', () => {
    act(() => {
      get().openWindow({ ...baseWindow, position: { x: 1200, y: 700 } });
      get().clampAll({ width: 1024, height: 768 });
    });
    const w = get().windows[0];
    expect(w.position.x + w.dimensions.width).toBeLessThanOrEqual(1024 - 16);
    expect(w.position.y + w.dimensions.height).toBeLessThanOrEqual(768 - 88);
  });

  it('minimizeAll hides every open window', () => {
    act(() => {
      get().openWindow(baseWindow);
      get().openWindow({ ...baseWindow, windowId: 'win-about', appId: 'about' });
      get().minimizeAll();
    });
    expect(get().windows.every((w) => w.isMinimized)).toBe(true);
    expect(get().focusedWindowId).toBeNull();
  });
});
