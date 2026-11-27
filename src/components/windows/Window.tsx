import React, { Suspense, useEffect, useState } from 'react';
import { Maximize, X, Minus } from 'lucide-react';

const MOBILE_BREAKPOINT = 768;

interface WindowProps {
  windowId: string;
  appId: string;
  title: string;
  lazy: () => Promise<{ default: React.ComponentType<any> }>;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  isActive: boolean;
  position: { x: number; y: number };
  dimensions: { width: number; height: number };
  zIndex: number;
  onClose: () => void;
  onMinimize: () => void;
  onMaximize: () => void;
  onRestore: () => void;
  onFocus: () => void;
  onUpdatePosition: (position: { x: number; y: number }) => void;
  onUpdateDimensions: (dimensions: { width: number; height: number }) => void;
}

export const Window = ({
  title,
  lazy,
  isOpen,
  isMinimized,
  isMaximized,
  isActive,
  position,
  dimensions,
  zIndex,
  onClose,
  onMinimize,
  onMaximize,
  onRestore,
  onFocus,
  onUpdatePosition,
  onUpdateDimensions,
}: WindowProps) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const headerRef = React.useRef<HTMLDivElement>(null);
  const [mobile, setMobile] = useState<boolean>(typeof window !== 'undefined' && window.innerWidth < MOBILE_BREAKPOINT);

  useEffect(() => {
    const onResize = () => setMobile(window.innerWidth < MOBILE_BREAKPOINT);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const cbRef = React.useRef({
    onFocus,
    onClose,
    onMinimize,
    onMaximize,
    onRestore,
    onUpdatePosition,
    onUpdateDimensions,
  });
  cbRef.current = { onFocus, onClose, onMinimize, onMaximize, onRestore, onUpdatePosition, onUpdateDimensions };

  const LazyComponent = React.useMemo(() => React.lazy(lazy), [lazy]);

  React.useEffect(() => {
    if (isOpen && !isMinimized) {
      cbRef.current.onFocus();
      ref.current?.focus();
    }
  }, [isOpen, isMinimized]);

  const handleMouseDown = React.useCallback(
    (e: React.MouseEvent) => {
      if (mobile) return;
      if (!headerRef.current?.contains(e.target as Node)) return;
      cbRef.current.onFocus();
      const startX = e.clientX;
      const startY = e.clientY;
      const win = ref.current!;
      const startLeft = position.x;
      const startTop = position.y;
      const panelHeight = 48;
      const dockBuffer = 80;

      const clampPosition = (left: number, top: number) => {
        const maxLeft = window.innerWidth - win.offsetWidth - 24;
        const maxTop = window.innerHeight - win.offsetHeight - dockBuffer;
        return {
          x: Math.max(24, Math.min(left, maxLeft)),
          y: Math.max(panelHeight + 12, Math.min(top, maxTop)),
        };
      };

      const onMove = (ev: MouseEvent) => {
        if (isMaximized) return;
        const nextLeft = startLeft + ev.clientX - startX;
        const nextTop = startTop + ev.clientY - startY;
        const clamped = clampPosition(nextLeft, nextTop);
        win.style.left = `${clamped.x}px`;
        win.style.top = `${clamped.y}px`;
        cbRef.current.onUpdatePosition({ x: clamped.x, y: clamped.y });
      };
      const onUp = () => {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      };
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    },
    [isMaximized, position.x, position.y]
  );

  const MIN_WIDTH = 480;
  const MIN_HEIGHT = 360;

  const handleResizeDown = React.useCallback(
    (e: React.PointerEvent) => {
      if (mobile || isMaximized) return;
      e.preventDefault();
      const win = ref.current!;
      const startX = e.clientX;
      const startY = e.clientY;
      const startWidth = dimensions.width;
      const startHeight = dimensions.height;
      win.setPointerCapture(e.pointerId);

      const onMove = (ev: PointerEvent) => {
        let nextWidth = startWidth + ev.clientX - startX;
        let nextHeight = startHeight + ev.clientY - startY;
        nextWidth = Math.max(MIN_WIDTH, Math.min(nextWidth, window.innerWidth - win.offsetLeft - 24));
        nextHeight = Math.max(MIN_HEIGHT, Math.min(nextHeight, window.innerHeight - win.offsetTop - 88));
        win.style.width = `${nextWidth}px`;
        win.style.height = `${nextHeight}px`;
        cbRef.current.onUpdateDimensions({ width: nextWidth, height: nextHeight });
      };
      const onUp = () => {
        win.releasePointerCapture(e.pointerId);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    },
    [mobile, isMaximized, dimensions.width, dimensions.height]
  );

  const isMaximizedStyle = isMaximized
    ? mobile
      ? { top: 0, left: 0, right: 0, bottom: 0, width: 'auto', height: 'auto' }
      : { top: 48, left: 0, right: 0, bottom: 64, width: 'auto', height: 'auto' }
    : {
        top: position.y,
        left: position.x,
        width: dimensions.width,
        height: dimensions.height,
      };

  return (
    <div
      ref={ref}
      tabIndex={-1}
      className={`fixed rounded-xl flex flex-col overflow-hidden backdrop-blur-sm ${
        isMaximized ? '' : ''
      } ${isActive ? 'border border-accent/60 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.7)]' : 'border border-border shadow-lg'}`}
      style={{
        zIndex,
        display: isOpen ? 'flex' : 'none',
        opacity: isMinimized ? 0 : 1,
        backgroundColor: 'var(--surface-panel)',
        ...isMaximizedStyle,
      }}
      onMouseDown={handleMouseDown}
    >
      <div
        ref={headerRef}
        className={`flex items-center justify-between px-4 py-2.5 border-b border-border bg-surface-elevated/90 backdrop-blur-md cursor-default select-none ${
          isActive ? 'border-b-accent/80' : 'border-b-border/60'
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-primary-text">{title}</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={cbRef.current.onMinimize}
            aria-label="Minimize"
            className="w-6 h-6 rounded hover:bg-surface-raised flex items-center justify-center text-xs"
            title="Minimize"
          >
            <Minus className="w-3 h-3" />
          </button>
          <button
            onClick={isMaximized ? cbRef.current.onRestore : cbRef.current.onMaximize}
            aria-label={isMaximized ? 'Restore' : 'Maximize'}
            className="w-6 h-6 rounded hover:bg-surface-raised flex items-center justify-center text-xs"
            title={isMaximized ? 'Restore' : 'Maximize'}
          >
            <Maximize className="w-3 h-3" />
          </button>
          <button
            onClick={cbRef.current.onClose}
            aria-label="Close"
            className="w-6 h-6 rounded hover:bg-error hover:text-white flex items-center justify-center text-xs"
            title="Close"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-auto p-4 bg-surface-panel">
        <Suspense fallback={<div className="p-4 text-muted-text">Loading {title}...</div>}>
          <LazyComponent />
        </Suspense>
      </div>
      {!isMaximized && !mobile && (
        <div
          onPointerDown={handleResizeDown}
          className="absolute right-0 bottom-0 w-6 h-6 cursor-se-resize"
          style={{ touchAction: 'none' }}
        />
      )}
    </div>
  );
};
