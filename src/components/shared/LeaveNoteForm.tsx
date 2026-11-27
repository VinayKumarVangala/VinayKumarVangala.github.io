import { useId, useState } from 'react';
import { AlertTriangle, Check, Send } from 'lucide-react';
import { contact } from '@/data/contact';
import { NOTE_LIMITS, sendNote } from '@/lib/sendNote';
import { cn } from '@/lib/utils';

type Status = 'idle' | 'sending' | 'sent' | 'error';

interface LeaveNoteFormProps {
  /** Fewer rows for the landing widget, where height is tight. */
  compact?: boolean;
  className?: string;
}

const fieldClass =
  'w-full rounded-md border border-border bg-background-elevated text-sm text-primary-text placeholder:text-muted-text hover:border-muted-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent';

export const LeaveNoteForm = ({ compact, className }: LeaveNoteFormProps) => {
  const id = useId();
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [botcheck, setBotcheck] = useState('');
  const [status, setStatus] = useState<Status>('idle');

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || status === 'sending') return;
    setStatus('sending');
    try {
      await sendNote({ name, message, botcheck });
      setName('');
      setMessage('');
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  const clearResult = () => {
    if (status === 'sent' || status === 'error') setStatus('idle');
  };

  return (
    <form onSubmit={onSubmit} aria-label="Leave a note" className={cn('flex flex-col', compact ? 'gap-2.5' : 'gap-3', className)}>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-name`} className="text-[13px] text-secondary-text">
          Name <span className="text-muted-text">(optional)</span>
        </label>
        <input
          id={`${id}-name`}
          name="name"
          type="text"
          autoComplete="name"
          maxLength={NOTE_LIMITS.name}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            clearResult();
          }}
          className={cn(fieldClass, 'h-9 px-3')}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-message`} className="text-[13px] text-secondary-text">
          Message
        </label>
        <textarea
          id={`${id}-message`}
          name="message"
          required
          rows={compact ? 2 : 6}
          maxLength={NOTE_LIMITS.message}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            clearResult();
          }}
          className={cn(fieldClass, 'resize-y px-3 py-2 leading-relaxed')}
        />
      </div>
      <input
        type="text"
        name="botcheck"
        value={botcheck}
        onChange={(e) => setBotcheck(e.target.value)}
        style={{ display: 'none' }}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={status === 'sending' || !message.trim()}
          className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-accent px-4 text-sm font-semibold text-accent-contrast transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-50"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          {status === 'sending' ? 'Sending...' : 'Send note'}
        </button>
        {!compact && message.length > NOTE_LIMITS.message * 0.8 && (
          <span className="font-mono text-[11px] text-muted-text">
            {message.length} / {NOTE_LIMITS.message}
          </span>
        )}
      </div>
      <div aria-live="polite" className="empty:hidden">
        {status === 'sent' && (
          <p className="flex items-start gap-2 text-sm text-primary-text">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
            Thanks, your note was sent.
          </p>
        )}
        {status === 'error' && (
          <p role="alert" className="flex items-start gap-2 text-sm text-primary-text">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-error" aria-hidden="true" />
            <span>
              The note didn't send. Try again, or email{' '}
              <a href={`mailto:${contact.email}`} className="break-all text-accent hover:underline">
                {contact.email}
              </a>
              .
            </span>
          </p>
        )}
      </div>
    </form>
  );
};
