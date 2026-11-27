import { useEffect, useRef, useState } from 'react';

export interface CountUpProps {
  to: number;
  durationMs?: number;
  /** Shows the final value immediately. */
  instant?: boolean;
  className?: string;
}

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

/** Counts from zero to `to` once per mount, after React Bits' CountUp. */
export const CountUp = ({ to, durationMs = 900, instant, className }: CountUpProps) => {
  const [value, setValue] = useState(instant ? to : 0);
  const frame = useRef(0);

  useEffect(() => {
    if (instant) {
      setValue(to);
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      setValue(Math.round(easeOutCubic(progress) * to));
      if (progress < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  }, [to, durationMs, instant]);

  return (
    <span className={className}>
      <span className="sr-only">{to}</span>
      <span aria-hidden="true">{value}</span>
    </span>
  );
};
