import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface RadioCardOption<T extends string> {
  value: T;
  label: string;
  description?: string;
  preview?: React.ReactNode;
}

export interface RadioCardGroupProps<T extends string> {
  name: string;
  label: string;
  value: T;
  options: RadioCardOption<T>[];
  onChange: (value: T) => void;
  className?: string;
}

/** Selected state is a 2px accent ring plus a check badge, readable in every theme. */
export const RadioCardGroup = <T extends string>({ name, label, value, options, onChange, className }: RadioCardGroupProps<T>) => (
  <fieldset className={className}>
    <legend className="sr-only">{label}</legend>
    <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-3">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <label
            key={option.value}
            className={cn(
              'relative flex cursor-pointer flex-col gap-2 rounded-lg border bg-surface p-2 transition-colors',
              selected ? 'border-accent ring-2 ring-accent' : 'border-border hover:border-muted-text',
              'has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent',
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={selected}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.preview}
            <span className="flex items-center justify-between gap-2 px-1 pb-0.5">
              <span className="min-w-0">
                <span className="block text-sm font-medium text-primary-text">{option.label}</span>
                {option.description && <span className="block truncate text-xs text-muted-text">{option.description}</span>}
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border',
                  selected ? 'border-accent bg-accent text-accent-contrast' : 'border-border',
                )}
              >
                {selected && <Check className="h-3 w-3" strokeWidth={3} />}
              </span>
            </span>
          </label>
        );
      })}
    </div>
  </fieldset>
);
