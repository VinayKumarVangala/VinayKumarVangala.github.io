import { useRef } from 'react';
import { useReducedMotion } from '@/lib/useReducedMotion';

export interface MagnetProps {
  children: React.ReactNode;
  /** Maximum pull in px toward the pointer. */
  strength?: number;
  className?: string;
}

/** Pulls its child slightly toward a nearby mouse pointer, after React Bits' Magnet. Off for touch and reduced motion. */
export const Magnet = ({ children, strength = 8, className }: MagnetProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();

  const move = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || reducedMotion || e.pointerType !== 'mouse') return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    el.style.transform = `translate(${Math.max(-1, Math.min(1, dx)) * strength}px, ${Math.max(-1, Math.min(1, dy)) * strength}px)`;
  };

  const reset = () => {
    if (ref.current) ref.current.style.transform = '';
  };

  return (
    <span ref={ref} onPointerMove={move} onPointerLeave={reset} className={`inline-flex transition-transform duration-150 ease-out ${className ?? ''}`}>
      {children}
    </span>
  );
};
