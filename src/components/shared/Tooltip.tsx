import { cn } from '@/lib/utils';

export interface TooltipProps {
  text: string;
  side?: 'top' | 'bottom';
  children: React.ReactNode;
  className?: string;
}

/** Hover and focus tooltip for icon-only controls. The control itself must still carry an aria-label. */
export const Tooltip = ({ text, side = 'bottom', children, className }: TooltipProps) => (
  <span className={cn('group/tooltip relative inline-flex', className)}>
    {children}
    <span
      role="tooltip"
      className={cn(
        'pointer-events-none absolute left-1/2 z-[70] -translate-x-1/2 whitespace-nowrap rounded border border-border bg-background-elevated px-2 py-1 text-xs text-primary-text opacity-0 shadow-lg transition-opacity duration-150',
        'group-focus-within/tooltip:opacity-100 group-hover/tooltip:opacity-100 group-hover/tooltip:delay-300',
        side === 'bottom' ? 'top-full mt-1.5' : 'bottom-full mb-1.5',
      )}
    >
      {text}
    </span>
  </span>
);
