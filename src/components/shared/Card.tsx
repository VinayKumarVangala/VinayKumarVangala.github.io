import { cn } from '@/lib/utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padded?: boolean;
  raised?: boolean;
}

export const Card = ({ className, padded = true, raised = false, ...props }: CardProps) => {
  return (
    <div
      role="region"
      aria-roledescription="card"
      className={cn(
        'rounded-lg border border-border bg-surface-panel',
        raised && 'shadow-lg',
        padded && 'p-5',
        className
      )}
      {...props}
    />
  );
};
