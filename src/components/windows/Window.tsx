import React from 'react';
import { Maximize, X, Minus } from 'lucide-react';

interface WindowProps {
  windowId: string;
  title: string;
  children: React.ReactNode;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  onClose: () => void;
  onMinimize: () => void;
  onMaximize: () => void;
  onRestore: () => void;
  onFocus: () => void;
}

export const Window = ({
  title,
  children,
  isOpen,
  isMinimized,
  isMaximized,
  onClose,
  onMinimize,
  onMaximize,
  onRestore,
  onFocus,
}: WindowProps) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const headerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (isOpen && !isMinimized) {
      onFocus();
      ref.current?.focus();
    }
  }, [isOpen, isMinimized, onFocus]);

  const handleMouseDown = React.useCallback(
    (e: React.MouseEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) return;
      onFocus();
      const startX = e.clientX;
      const startY = e.clientY;
      const win = ref.current!;
      const startLeft = win.offsetLeft;
      const startTop = win.offsetTop;

      const onMove = (ev: MouseEvent) => {
        if (isMaximized) return;
        win.style.left = `${startLeft + ev.clientX - startX}px`;
        win.style.top = `${startTop + ev.clientY - startY}px`;
      };
      const onUp = () => {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      };
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    },
    [onFocus, isMaximized]
  );

  return (
    <div
      ref={ref}
      tabIndex={-1}
      className={`fixed z-[10] rounded-xl border border-border bg-surface-panel shadow-lg flex flex-col overflow-hidden ${
        isMaximized
          ? 'top-12 left-0 right-0 bottom-6 w-auto h-auto'
          : ''
      }`}
      style={{
        left: isMaximized ? undefined : 200,
        top: isMaximized ? undefined : 160,
        width: isMaximized ? undefined : 740,
        height: isMaximized ? undefined : 560,
        display: isOpen ? 'flex' : 'none',
        opacity: isMinimized ? 0 : 1,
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
            onClick={onMinimize}
            aria-label="Minimize"
            className="w-6 h-6 rounded hover:bg-surface-raised flex items-center justify-center text-xs"
            title="Minimize"
          >
            <Minus className="w-3 h-3" />
          </button>
          <button
            onClick={isMaximized ? onRestore : onMaximize}
            aria-label={isMaximized ? 'Restore' : 'Maximize'}
            className="w-6 h-6 rounded hover:bg-surface-raised flex items-center justify-center text-xs"
            title={isMaximized ? 'Restore' : 'Maximize'}
          >
            <Maximize className="w-3 h-3" />
          </button>
          <button
            onClick={onClose}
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
