import { describe, it, expect, beforeEach } from 'vitest';
import { useWindowStore } from './windowStore';
import { act } from 'react-dom/test-utils';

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

  it('increments zIndex on focus', () => {
    const { openWindow, focusWindow } = get();
    act(() => {
      openWindow(baseWindow);
    });
    const firstZ = get().windows[0].zIndex;
    act(() => {
      focusWindow('win-home');
    });
    expect(get().windows[0].zIndex).toBeGreaterThan(firstZ);
  });
});
