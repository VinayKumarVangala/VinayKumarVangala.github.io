import { cn } from '@/lib/utils';

export interface BlurTextProps {
  text: string;
  /** When false the text renders statically (already revealed). */
  animate: boolean;
  /** Delay before the first word, in ms. */
  delay?: number;
  /** Gap between words, in ms. */
  step?: number;
  className?: string;
}

/**
 * Word-by-word blur-in reveal, after React Bits' BlurText, done with CSS keyframes
 * so it adds no runtime dependency. Screen readers get the whole string at once.
 */
export const BlurText = ({ text, animate, delay = 0, step = 90, className }: BlurTextProps) => {
  const words = text.split(' ');
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      {words.map((word, i) => (
        <span
          key={`${word}-${i}`}
          aria-hidden="true"
          className={cn('inline-block whitespace-pre', animate && 'blur-reveal')}
          style={animate ? { animationDelay: `${delay + i * step}ms` } : undefined}
        >
          {word}
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </span>
  );
};
