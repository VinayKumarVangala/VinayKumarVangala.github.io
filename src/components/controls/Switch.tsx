import { useId } from 'react';
import { cn } from '@/lib/utils';

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}

export const Switch = ({ checked, onChange, label, description, disabled }: SwitchProps) => {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <label htmlFor={id} className="text-sm text-primary-text">
          {label}
        </label>
        {description && <p className="text-[13px] text-muted-text">{description}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex h-6 w-10 shrink-0 items-center rounded-full border transition-colors',
          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50',
          checked ? 'border-accent bg-accent' : 'border-border bg-surface-raised',
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'h-4 w-4 rounded-full shadow transition-transform duration-150',
            checked ? 'translate-x-[19px] bg-accent-contrast' : 'translate-x-[3px] bg-muted-text',
          )}
        />
      </button>
    </div>
  );
};
