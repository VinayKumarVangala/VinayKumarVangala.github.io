import { describe, it, expect } from 'vitest';
import {
  CASCADE_STEP,
  MIN_WINDOW,
  clampRect,
  defaultWindowRect,
  getWorkspace,
} from './windowGeometry';

const desktop = { width: 1440, height: 900 };

describe('window geometry', () => {
  it('opens at about 70% x 75% of the workspace, centred', () => {
    const ws = getWorkspace(desktop);
    const rect = defaultWindowRect(desktop, 0);
    expect(rect.width).toBe(Math.round(ws.width * 0.7));
    expect(rect.height).toBe(Math.round(ws.height * 0.75));
    expect(Math.abs(rect.x - (ws.x + (ws.width - rect.width) / 2))).toBeLessThanOrEqual(1);
    expect(Math.abs(rect.y - (ws.y + (ws.height - rect.height) / 2))).toBeLessThanOrEqual(1);
  });

  it('keeps clear of the top panel', () => {
    const rect = defaultWindowRect(desktop, 0);
    expect(rect.y).toBeGreaterThanOrEqual(getWorkspace(desktop).y);
  });

  it('cascades by 28px per open window', () => {
    const first = defaultWindowRect(desktop, 0);
    const second = defaultWindowRect(desktop, 1);
    expect(second.x - first.x).toBe(CASCADE_STEP);
    expect(second.y - first.y).toBe(CASCADE_STEP);
  });

  it('never goes below the minimum size when the workspace allows it', () => {
    const rect = defaultWindowRect({ width: 800, height: 600 }, 0);
    expect(rect.width).toBeGreaterThanOrEqual(MIN_WINDOW.width);
    expect(rect.height).toBeGreaterThanOrEqual(MIN_WINDOW.height);
  });

  it('clamps a dragged window back inside the workspace', () => {
    const ws = getWorkspace(desktop);
    const rect = clampRect({ x: 5000, y: -200, width: 600, height: 400 }, desktop);
    expect(rect.x + rect.width).toBe(ws.x + ws.width);
    expect(rect.y).toBe(ws.y);
  });

  it('shrinks a window that no longer fits after a viewport resize', () => {
    const small = { width: 900, height: 600 };
    const ws = getWorkspace(small);
    const rect = clampRect({ x: 100, y: 100, width: 1300, height: 800 }, small);
    expect(rect.width).toBe(ws.width);
    expect(rect.height).toBe(ws.height);
    expect(rect.x).toBe(ws.x);
  });
});
