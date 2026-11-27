import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/lib/useReducedMotion';

const GLYPHS = 'abcdefghijklmnopqrstuvwxyz0123456789@._-';
const DURATION_MS = 550;
const FRAME_MS = 35;

export interface DecryptedTextProps {
  text: string;
  /** Scramble while true (for example on hover of a parent). */
  active: boolean;
  className?: string;
}

/**
 * Scrambles the text and resolves it left to right, after React Bits' DecryptedText.
 * Width never changes (one glyph per character), and assistive tech always gets the real text.
 */
export const DecryptedText = ({ text, active, className }: DecryptedTextProps) => {
  const [shown, setShown] = useState(text);
  const reducedMotion = useReducedMotion();
  const timer = useRef<number>();

  useEffect(() => {
    if (!active || reducedMotion) {
      setShown(text);
      return;
    }
    const start = performance.now();
    timer.current = window.setInterval(() => {
      const resolved = Math.floor(((performance.now() - start) / DURATION_MS) * text.length);
      if (resolved >= text.length) {
        setShown(text);
        window.clearInterval(timer.current);
        return;
      }
      setShown(
        text
          .split('')
          .map((ch, i) => (i < resolved ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
          .join(''),
      );
    }, FRAME_MS);
    return () => window.clearInterval(timer.current);
  }, [active, reducedMotion, text]);

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{shown}</span>
    </span>
  );
};
