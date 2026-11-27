import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

export interface RotatingTextProps {
  items: string[];
  intervalMs?: number;
  /** Stops on the current item; the first item shows when motion is reduced. */
  paused?: boolean;
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Cycles through short phrases, after React Bits' RotatingText. Pauses on hover and focus.
 * The full list is exposed to assistive technology instead of the changing text.
 */
export const RotatingText = ({ items, intervalMs = 2600, paused, reducedMotion, className }: RotatingTextProps) => {
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const stopped = paused || hovered || reducedMotion || items.length < 2;

  useEffect(() => {
    if (stopped) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % items.length), intervalMs);
    return () => window.clearInterval(id);
  }, [stopped, items.length, intervalMs]);

  const current = reducedMotion ? 0 : index;

  return (
    <span
      className={cn('relative inline-flex overflow-hidden align-bottom', className)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <span className="sr-only">{items.join(', ')}</span>
      <span key={current} aria-hidden="true" className={cn('inline-block', !reducedMotion && 'rotate-in')}>
        {items[current]}
      </span>
    </span>
  );
};
