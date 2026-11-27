export type Point = { x: number; y: number };
export type Size = { width: number; height: number };
export type Rect = Point & Size;
export type Viewport = Size;

export const PANEL_HEIGHT = 48;
export const DOCK_RESERVE = 88;
export const MOBILE_DOCK_RESERVE = 64;
export const EDGE_GAP = 16;
export const MIN_WINDOW: Size = { width: 480, height: 360 };
export const CASCADE_STEP = 28;
export const MOBILE_BREAKPOINT = 768;

const DEFAULT_FRACTION = { width: 0.7, height: 0.75 };
const WIDE_FRACTION = { width: 0.78, height: 0.78 };

export const isMobileViewport = (viewport: Viewport) => viewport.width < MOBILE_BREAKPOINT;

/** The area windows may occupy: below the top panel, above the dock, inset from the edges. */
export const getWorkspace = (viewport: Viewport): Rect => {
  if (isMobileViewport(viewport)) {
    return {
      x: 0,
      y: PANEL_HEIGHT,
      width: viewport.width,
      height: Math.max(0, viewport.height - PANEL_HEIGHT - MOBILE_DOCK_RESERVE),
    };
  }
  const top = PANEL_HEIGHT + EDGE_GAP;
  return {
    x: EDGE_GAP,
    y: top,
    width: Math.max(0, viewport.width - EDGE_GAP * 2),
    height: Math.max(0, viewport.height - top - DOCK_RESERVE),
  };
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max));

export const clampSize = (size: Size, viewport: Viewport): Size => {
  const workspace = getWorkspace(viewport);
  return {
    width: Math.round(clamp(size.width, Math.min(MIN_WINDOW.width, workspace.width), workspace.width)),
    height: Math.round(clamp(size.height, Math.min(MIN_WINDOW.height, workspace.height), workspace.height)),
  };
};

/** Keeps a window fully inside the workspace, shrinking it first if it cannot fit. */
export const clampRect = (rect: Rect, viewport: Viewport): Rect => {
  const workspace = getWorkspace(viewport);
  const size = clampSize(rect, viewport);
  return {
    ...size,
    x: Math.round(clamp(rect.x, workspace.x, workspace.x + workspace.width - size.width)),
    y: Math.round(clamp(rect.y, workspace.y, workspace.y + workspace.height - size.height)),
  };
};

/** Centred default placement, cascading by CASCADE_STEP for each window already open. */
export const defaultWindowRect = (viewport: Viewport, openCount: number, wide = false): Rect => {
  const workspace = getWorkspace(viewport);
  const fraction = wide ? WIDE_FRACTION : DEFAULT_FRACTION;
  const size = clampSize(
    { width: workspace.width * fraction.width, height: workspace.height * fraction.height },
    viewport,
  );
  const centred = {
    x: workspace.x + (workspace.width - size.width) / 2,
    y: workspace.y + (workspace.height - size.height) / 2,
  };
  const room = Math.min(workspace.width - size.width, workspace.height - size.height) / 2;
  const steps = room >= CASCADE_STEP ? Math.floor(room / CASCADE_STEP) + 1 : 1;
  const offset = (openCount % steps) * CASCADE_STEP;
  return clampRect({ ...size, x: centred.x + offset, y: centred.y + offset }, viewport);
};

export const currentViewport = (): Viewport => ({
  width: typeof window === 'undefined' ? 1440 : window.innerWidth,
  height: typeof window === 'undefined' ? 900 : window.innerHeight,
});
