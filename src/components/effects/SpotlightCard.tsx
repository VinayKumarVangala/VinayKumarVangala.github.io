import { useRef } from 'react';
import { cn } from '@/lib/utils';

export interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

/**
 * Card with a soft accent glow that follows the pointer, after React Bits' SpotlightCard.
 * Mouse only: touch and pen never set the glow, and reduced motion hides it via CSS.
 */
export const SpotlightCard = ({ children, className, onPointerMove, ...props }: SpotlightCardProps) => {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      onPointerMove={(e) => {
        onPointerMove?.(e);
        if (e.pointerType !== 'mouse' || !ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        ref.current.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
        ref.current.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
      }}
      className={cn('spotlight-card relative', className)}
      {...props}
    >
      {children}
    </div>
  );
};
