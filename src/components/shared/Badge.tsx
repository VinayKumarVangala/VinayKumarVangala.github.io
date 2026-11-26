import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'error' | 'muted';
}

export const Badge = ({ className, variant = 'default', ...props }: BadgeProps) => {
  const base = 'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium';
  const variants: Record<string, string> = {
    default: 'border-border text-muted-text bg-transparent',
    success: 'border-success text-success bg-success/10',
    warning: 'border-warning text-warning bg-warning/10',
    error: 'border-error text-error bg-error/10',
    muted: 'border-border text-muted-text bg-transparent',
  };
  return (
    <span className={cn(base, variants[variant], className)} {...props} />
  );
};
