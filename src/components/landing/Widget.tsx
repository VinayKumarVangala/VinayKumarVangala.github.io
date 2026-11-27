import { cn } from '@/lib/utils';

export interface WidgetMotionProps {
  className?: string;
  style?: React.CSSProperties;
}

export interface WidgetProps {
  label: string;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

/** Plasma-style glass panel used for the landing widgets. */
export const Widget = ({ label, children, className, style }: WidgetProps) => (
  <section
    aria-label={label}
    style={style}
    className={cn(
      'rounded-lg border border-border/70 bg-background/70 p-4 shadow-[var(--shadow-window)] backdrop-blur-md',
      className,
    )}
  >
    <h2 className="meta-label mb-3">{label}</h2>
    {children}
  </section>
);
