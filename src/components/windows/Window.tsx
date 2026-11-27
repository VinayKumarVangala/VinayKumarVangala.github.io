import { Suspense, lazy, useCallback, useEffect, useRef, type ComponentType, type LazyExoticComponent } from 'react';
import { Copy, Minus, Square, X } from 'lucide-react';
import { useWindowStore } from '@/stores/windowStore';
import { appById } from '@/applications/registry';
import { MIN_WINDOW, clampRect, currentViewport, getWorkspace, isMobileViewport, type Rect } from '@/lib/windowGeometry';
import { cn } from '@/lib/utils';
import { WindowErrorBoundary } from './WindowErrorBoundary';

const KEYBOARD_STEP = 16;

const lazyComponents = new Map<string, LazyExoticComponent<ComponentType>>();

const componentFor = (appId: string) => {
  const cached = lazyComponents.get(appId);
  if (cached) return cached;
  const app = appById.get(appId);
  if (!app?.lazy) return null;
  const component = lazy(app.lazy);
  lazyComponents.set(appId, component);
  return component;
};

type Gesture = { kind: 'move' | 'resize'; pointerId: number; startX: number; startY: number; start: Rect; rect: Rect };

interface WindowProps {
  windowId: string;
}

export const Window = ({ windowId }: WindowProps) => {
  const win = useWindowStore((s) => s.windows.find((w) => w.windowId === windowId));
  const isActive = useWindowStore((s) => s.focusedWindowId === windowId);
  const ref = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);

  const actions = useWindowStore.getState();

  const applyRect = (rect: Rect) => {
    const el = ref.current;
    if (!el) return;
    el.style.left = `${rect.x}px`;
    el.style.top = `${rect.y}px`;
    el.style.width = `${rect.width}px`;
    el.style.height = `${rect.height}px`;
  };

  useEffect(() => {
    if (win?.isOpen && !win.isMinimized) ref.current?.focus({ preventScroll: true });
  }, [win?.isOpen, win?.isMinimized]);

  const beginGesture = useCallback(
    (kind: Gesture['kind']) => (e: React.PointerEvent<HTMLElement>) => {
      const current = useWindowStore.getState().getWindow(windowId);
      if (!current || e.button !== 0) return;
      if (current.isMaximized || isMobileViewport(currentViewport())) return;
      if (kind === 'move' && (e.target as HTMLElement).closest('button')) return;
      e.preventDefault();
      useWindowStore.getState().focusWindow(windowId);
      const start = { ...current.position, ...current.dimensions };
      e.currentTarget.setPointerCapture(e.pointerId);
      gesture.current = { kind, pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, start, rect: start };
    },
    [windowId],
  );

  const onGestureMove = (e: React.PointerEvent<HTMLElement>) => {
    const g = gesture.current;
    if (!g || g.pointerId !== e.pointerId) return;
    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;
    const next =
      g.kind === 'move'
        ? { ...g.start, x: g.start.x + dx, y: g.start.y + dy }
        : resizeWithinWorkspace(g.start, dx, dy);
    g.rect = clampRect(next, currentViewport());
    applyRect(g.rect);
  };

  const endGesture = (e: React.PointerEvent<HTMLElement>) => {
    const g = gesture.current;
    if (!g || g.pointerId !== e.pointerId) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    gesture.current = null;
    useWindowStore.getState().setWindowRect(windowId, g.rect);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!e.altKey || !win || win.isMaximized) return;
    const delta = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!delta) return;
    e.preventDefault();
    const [dx, dy] = delta.map((d) => d * KEYBOARD_STEP);
    const start = { ...win.position, ...win.dimensions };
    const next = e.shiftKey
      ? { ...start, width: start.width + dx, height: start.height + dy }
      : { ...start, x: start.x + dx, y: start.y + dy };
    actions.setWindowRect(windowId, clampRect(next, currentViewport()));
  };

  if (!win || !win.isOpen) return null;
  const Body = componentFor(win.appId);
  if (!Body) return null;

  const viewport = currentViewport();
  const maximizedRect = getWorkspace(viewport);
  const frame = win.isMaximized
    ? maximizedRect
    : { ...win.position, ...win.dimensions };
  const mobile = isMobileViewport(viewport);
  const maximized = win.isMaximized || mobile;

  return (
    <section
      ref={ref}
      tabIndex={-1}
      role="dialog"
      aria-label={win.title}
      data-window-id={windowId}
      onPointerDownCapture={() => actions.focusWindow(windowId)}
      onKeyDown={onKeyDown}
      className={cn(
        'window-enter fixed flex flex-col overflow-hidden border outline-none',
        win.appId === 'terminal' ? 'bg-transparent' : 'bg-surface',
        maximized ? 'rounded-none' : 'rounded-lg',
        isActive ? 'border-accent/50' : 'border-border',
      )}
      style={{
        zIndex: win.zIndex,
        display: win.isMinimized ? 'none' : 'flex',
        left: frame.x,
        top: frame.y,
        width: frame.width,
        height: frame.height,
        boxShadow: 'var(--shadow-window)',
      }}
    >
      <header
        onPointerDown={beginGesture('move')}
        onPointerMove={onGestureMove}
        onPointerUp={endGesture}
        onPointerCancel={endGesture}
        onDoubleClick={() => (win.isMaximized ? actions.restoreWindow(windowId) : actions.maximizeWindow(windowId))}
        className={cn(
          'flex h-10 shrink-0 select-none items-center justify-between border-b pl-4 pr-1.5',
          'bg-background-elevated',
          isActive ? 'border-accent/30' : 'border-border',
        )}
        style={{ touchAction: 'none' }}
      >
        <h2 className={cn('truncate text-[13px] font-semibold', isActive ? 'text-primary-text' : 'text-muted-text')}>
          {win.title}
        </h2>
        <div className="flex items-center gap-0.5" data-tour="window-controls">
          <TitleButton label="Minimize" onClick={() => actions.minimizeWindow(windowId)}>
            <Minus className="h-4 w-4" />
          </TitleButton>
          {!mobile && (
            <TitleButton
              label={win.isMaximized ? 'Restore' : 'Maximize'}
              onClick={() => (win.isMaximized ? actions.restoreWindow(windowId) : actions.maximizeWindow(windowId))}
            >
              {win.isMaximized ? <Copy className="h-3.5 w-3.5" /> : <Square className="h-3.5 w-3.5" />}
            </TitleButton>
          )}
          <TitleButton label="Close" danger onClick={() => actions.closeWindow(windowId)}>
            <X className="h-4 w-4" />
          </TitleButton>
        </div>
      </header>
      <div data-app={win.appId} className="app-body relative min-h-0 flex-1 overflow-auto">
        <WindowErrorBoundary>
          <Suspense fallback={<div className="p-4 font-mono text-xs text-muted-text">Loading</div>}>
            <Body />
          </Suspense>
        </WindowErrorBoundary>
      </div>
      {!maximized && (
        <div
          aria-hidden="true"
          onPointerDown={beginGesture('resize')}
          onPointerMove={onGestureMove}
          onPointerUp={endGesture}
          onPointerCancel={endGesture}
          className="absolute bottom-0 right-0 h-4 w-4 cursor-se-resize"
          style={{ touchAction: 'none' }}
        />
      )}
    </section>
  );
};

/** Grows from the bottom-right corner while the top-left corner stays put. */
const resizeWithinWorkspace = (start: Rect, dx: number, dy: number): Rect => {
  const workspace = getWorkspace(currentViewport());
  return {
    ...start,
    width: Math.max(MIN_WINDOW.width, Math.min(start.width + dx, workspace.x + workspace.width - start.x)),
    height: Math.max(MIN_WINDOW.height, Math.min(start.height + dy, workspace.y + workspace.height - start.y)),
  };
};

interface TitleButtonProps {
  label: string;
  danger?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

const TitleButton = ({ label, danger, onClick, children }: TitleButtonProps) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    onClick={onClick}
    className={cn(
      'flex h-7 w-7 items-center justify-center rounded text-muted-text transition-colors',
      'hover:bg-surface-raised hover:text-primary-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent',
      danger && 'hover:bg-error hover:text-accent-contrast',
    )}
  >
    {children}
  </button>
);
