import { useId, type ReactNode } from 'react';
import { AlertTriangle, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';

const inputClass =
  'w-full rounded-md border border-border bg-surface-raised px-3 text-sm text-primary-text placeholder:text-muted-text hover:border-muted-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent';

interface FieldShellProps {
  label: string;
  help?: string;
  required?: boolean;
  children: (id: string) => ReactNode;
}

const FieldShell = ({ label, help, required, children }: FieldShellProps) => {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-medium text-primary-text">
        {label}
        {required && <span className="text-muted-text"> (required)</span>}
      </label>
      {children(id)}
      {help && <p className="font-mono text-[11px] text-muted-text">{help}</p>}
    </div>
  );
};

interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  help?: string;
  required?: boolean;
  type?: 'text' | 'url' | 'email' | 'password' | 'date';
  placeholder?: string;
  mono?: boolean;
}

export const TextField = ({ label, value, onChange, help, required, type = 'text', placeholder, mono }: TextFieldProps) => (
  <FieldShell label={label} help={help} required={required}>
    {(id) => (
      <input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        spellCheck={type === 'text'}
        onChange={(e) => onChange(e.target.value)}
        className={cn(inputClass, 'h-9', mono && 'font-mono text-[13px]')}
      />
    )}
  </FieldShell>
);

interface TextAreaProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  help?: string;
  required?: boolean;
  rows?: number;
  mono?: boolean;
}

export const TextArea = ({ label, value, onChange, help, required, rows = 4, mono }: TextAreaProps) => (
  <FieldShell label={label} help={help} required={required}>
    {(id) => (
      <textarea
        id={id}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(inputClass, 'resize-y py-2 leading-relaxed', mono && 'font-mono text-[13px]')}
      />
    )}
  </FieldShell>
);

/** A list of strings edited as one line per item. Blank lines are kept while typing and dropped on save. */
export const LinesField = ({ label, value, onChange, help, required }: Omit<TextAreaProps, 'value' | 'onChange'> & { value: string[]; onChange: (value: string[]) => void }) => (
  <TextArea label={label} value={value.join('\n')} onChange={(text) => onChange(text.split('\n'))} help={help} required={required} rows={Math.min(14, Math.max(4, value.length * 2 + 1))} />
);

export const Panel = ({ title, actions, children }: { title: string; actions?: ReactNode; children: ReactNode }) => (
  <section className="rounded-lg border border-border bg-surface">
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3">
      <h2 className="text-base font-semibold text-primary-text">{title}</h2>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
    <div className="p-5">{children}</div>
  </section>
);

export const ErrorList = ({ errors }: { errors: string[] }) =>
  errors.length ? (
    <div role="alert" className="rounded-md border border-error/50 bg-error/10 p-3 text-sm text-primary-text">
      <p className="flex items-center gap-2 font-medium text-error">
        <AlertTriangle className="h-4 w-4" aria-hidden="true" />
        Fix these before saving
      </p>
      <ul className="mt-2 list-disc space-y-1 pl-6">
        {errors.map((e) => (
          <li key={e}>{e}</li>
        ))}
      </ul>
    </div>
  ) : null;

export type SaveStatus = { kind: 'idle' } | { kind: 'saving' } | { kind: 'saved'; commitUrl: string } | { kind: 'error'; message: string };

export const SaveNotice = ({ status, actionsUrl }: { status: SaveStatus; actionsUrl: string }) => {
  if (status.kind === 'idle') return null;
  if (status.kind === 'saving') return <p className="font-mono text-xs text-muted-text" role="status">Committing</p>;
  if (status.kind === 'error')
    return (
      <p role="alert" className="text-sm text-error">
        {status.message}
      </p>
    );
  return (
    <p role="status" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-primary-text">
      <span className="text-success">Committed.</span>
      <span className="text-secondary-text">The site republishes in about two minutes.</span>
      <a href={status.commitUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-accent hover:underline">
        View commit <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
      <a href={actionsUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-accent hover:underline">
        Deploy status <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
    </p>
  );
};

export const Loading = () => <p className="font-mono text-xs text-muted-text">Loading from GitHub</p>;
