import { useEffect, useState } from 'react';

export interface TextTypeProps {
  text: string;
  /** Milliseconds per character. */
  speed?: number;
  /** Shows the whole text at once (reduced motion, or the visitor skipped it). */
  skip?: boolean;
  onDone?: () => void;
  className?: string;
}

/** Types a single line out once, after React Bits' TextType. Assistive tech gets the full text. */
export const TextType = ({ text, speed = 22, skip, onDone, className }: TextTypeProps) => {
  const [count, setCount] = useState(skip ? text.length : 0);

  useEffect(() => {
    if (skip) setCount(text.length);
  }, [skip, text.length]);

  useEffect(() => {
    if (count >= text.length) {
      onDone?.();
      return;
    }
    const id = window.setTimeout(() => setCount((c) => c + 1), speed);
    return () => window.clearTimeout(id);
  }, [count, text.length, speed, onDone]);

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{text.slice(0, count)}</span>
    </span>
  );
};
