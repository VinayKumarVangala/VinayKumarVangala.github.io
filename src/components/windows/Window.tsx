import React from 'react';
import { Maximize, X, Minus } from 'lucide-react';

interface WindowProps {
  windowId: string;
  appId: string;
  title: string;
  children: React.ReactNode;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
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
  children,
  isOpen,
  isMinimized,
  isMaximized,
  position,
  dimensions,
  zIndex,
  onClose,
  onMinimize,
  onMaximize,
  onRestore,
  onFocus,
  onUpdatePosition,
}: WindowProps) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const headerRef = React.useRef<HTMLDivElement>(null);

  // Keep callback refs stable so the focus effect does not re-run on every
  // WindowManager render (which would cause an infinite render loop and
  // leave app windows blank).
  const cbRef = React.useRef({
    onFocus,
    onClose,
    onMinimize,
    onMaximize,
    onRestore,
    onUpdatePosition,
  });
  cbRef.current = { onFocus, onClose, onMinimize, onMaximize, onRestore, onUpdatePosition };

  React.useEffect(() => {
    if (isOpen && !isMinimized) {
      cbRef.current.onFocus();
      ref.current?.focus();
    }
  }, [isOpen, isMinimized]);

  const handleMouseDown = React.useCallback(
    (e: React.MouseEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) return;
      cbRef.current.onFocus();
      const startX = e.clientX;
      const startY = e.clientY;
      const win = ref.current!;
      const startLeft = position.x;
      const startTop = position.y;

      const onMove = (ev: MouseEvent) => {
        if (isMaximized) return;
        const nextLeft = startLeft + ev.clientX - startX;
        const nextTop = startTop + ev.clientY - startY;
        win.style.left = `${nextLeft}px`;
        win.style.top = `${nextTop}px`;
        cbRef.current.onUpdatePosition({ x: nextLeft, y: nextTop });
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

  const isMaximizedStyle = isMaximized
    ? { top: 12, left: 0, right: 0, bottom: 6, width: 'auto', height: 'auto' }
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
      className={`fixed rounded-xl border border-border bg-surface-panel shadow-lg flex flex-col overflow-hidden ${
        isMaximized ? '' : ''
      }`}
      style={{
        zIndex,
        display: isOpen ? 'flex' : 'none',
        opacity: isMinimized ? 0 : 1,
        ...isMaximizedStyle,
      }}
      onMouseDown={handleMouseDown}
    >
      <div
        ref={headerRef}
        className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-surface-elevated cursor-default select-none"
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
      <div className="flex-1 overflow-auto p-4">{children}</div>
    </div>
  );
};
