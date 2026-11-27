import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useNow } from '@/lib/useNow';
import { cn } from '@/lib/utils';
import { Widget, type WidgetMotionProps } from './Widget';

const TIME_ZONE = 'Asia/Kolkata';
const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

/** Year, month and day as seen in Hyderabad, whatever the visitor's own zone. */
const istParts = (date: Date) => {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' })
    .format(date)
    .split('-')
    .map(Number);
  return { year: parts[0], month: parts[1] - 1, day: parts[2] };
};

export const ClockWidget = ({ className, style }: WidgetMotionProps) => {
  const now = useNow(1000);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const time = now.toLocaleTimeString('en-IN', { timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit', hour12: false });
  const seconds = now.toLocaleTimeString('en-IN', { timeZone: TIME_ZONE, second: '2-digit' }).padStart(2, '0');
  const date = now.toLocaleDateString('en-GB', { timeZone: TIME_ZONE, weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div ref={containerRef} className={cn('relative', className)} style={style}>
      <Widget label="Local time">
        <button
          type="button"
          aria-expanded={open}
          aria-haspopup="dialog"
          onClick={() => setOpen((v) => !v)}
          className="-m-2 block w-[calc(100%+16px)] rounded-md p-2 text-left transition-colors hover:bg-surface-raised/60"
        >
          <span className="block font-mono text-[40px] font-medium leading-none tabular-nums text-primary-text">
            {time}
            <span className="ml-1 text-base text-muted-text">{seconds}</span>
          </span>
          <span className="mt-2 block text-sm text-secondary-text">{date}</span>
          <span className="block font-mono text-xs text-muted-text">Hyderabad, IST (UTC+05:30)</span>
        </button>
      </Widget>
      {open && <CalendarPopover today={istParts(now)} />}
    </div>
  );
};

const CalendarPopover = ({ today }: { today: { year: number; month: number; day: number } }) => {
  const [view, setView] = useState({ year: today.year, month: today.month });
  const first = new Date(Date.UTC(view.year, view.month, 1));
  const daysInMonth = new Date(Date.UTC(view.year, view.month + 1, 0)).getUTCDate();
  const leadingBlanks = (first.getUTCDay() + 6) % 7;
  const title = first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const shift = (delta: number) =>
    setView(({ year, month }) => {
      const next = month + delta;
      return { year: year + Math.floor(next / 12), month: ((next % 12) + 12) % 12 };
    });

  return (
    <div
      role="dialog"
      aria-label={`Calendar, ${title}`}
      className="absolute right-0 top-full z-20 mt-2 w-[264px] rounded-lg border border-border bg-surface p-3 shadow-[var(--shadow-window)]"
    >
      <div className="mb-2 flex items-center justify-between">
        <button type="button" aria-label="Previous month" onClick={() => shift(-1)} className="flex h-7 w-7 items-center justify-center rounded text-muted-text hover:bg-surface-raised hover:text-primary-text">
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="text-sm font-semibold text-primary-text">{title}</span>
        <button type="button" aria-label="Next month" onClick={() => shift(1)} className="flex h-7 w-7 items-center justify-center rounded text-muted-text hover:bg-surface-raised hover:text-primary-text">
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-0.5 text-center font-mono text-xs">
        {WEEKDAYS.map((d) => (
          <span key={d} className="py-1 text-muted-text">
            {d}
          </span>
        ))}
        {Array.from({ length: leadingBlanks }, (_, i) => (
          <span key={`blank-${i}`} />
        ))}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          const isToday = view.year === today.year && view.month === today.month && day === today.day;
          return (
            <span
              key={day}
              aria-current={isToday ? 'date' : undefined}
              className={cn('rounded py-1 tabular-nums', isToday ? 'bg-accent font-semibold text-accent-contrast' : 'text-secondary-text')}
            >
              {day}
            </span>
          );
        })}
      </div>
    </div>
  );
};
