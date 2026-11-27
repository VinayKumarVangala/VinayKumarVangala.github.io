import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
}

export const Checkbox = ({ checked, onChange, label, disabled }: CheckboxProps) => (
  <label className={cn('inline-flex cursor-pointer select-none items-center gap-2.5 text-sm', disabled && 'cursor-not-allowed opacity-50')}>
    <input
      type="checkbox"
      className="peer sr-only"
      checked={checked}
      disabled={disabled}
      onChange={(e) => onChange(e.target.checked)}
    />
    <span
      aria-hidden="true"
      className={cn(
        'flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border transition-colors',
        'peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent',
        checked ? 'border-accent bg-accent text-accent-contrast' : 'border-border bg-surface-raised',
      )}
    >
      {checked && <Check className="h-3 w-3" strokeWidth={3} />}
    </span>
    <span className="text-primary-text">{label}</span>
  </label>
);
