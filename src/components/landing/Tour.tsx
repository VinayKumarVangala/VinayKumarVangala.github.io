import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Compass, X } from 'lucide-react';
import { Button } from '@/components/shared/Button';
import { openApp } from '@/lib/openApp';
import { useWindowStore } from '@/stores/windowStore';

export const TOUR_KEY = 'vk-tour-dismissed';

interface TourStep {
  title: string;
  body: string;
  /** Selectors tried in order; the first visible match is highlighted. */
  targets: string[];
  prepare?: () => void;
}

const STEPS: TourStep[] = [
  {
    title: 'The dock',
    body: 'Every app lives here. Click an icon to open it; a dot marks the ones already open.',
    targets: ['[aria-label="Dock"]'],
  },
  {
    title: 'The launcher',
    body: 'Search apps by name from here, or press the Super key anywhere.',
    targets: ['[aria-label="Open application launcher"]'],
  },
  {
    title: 'Window controls',
    body: 'Minimize, maximize and close. Drag a title bar to move a window; Alt and the arrow keys move it too.',
    targets: ['[data-tour="window-controls"]'],
    prepare: () => {
      const anyVisible = useWindowStore.getState().windows.some((w) => w.isOpen && !w.isMinimized);
      if (!anyVisible) openApp('about');
    },
  },
  {
    title: 'Terminal',
    body: 'A shell over this portfolio. Try ls, cat and neofetch.',
    targets: ['[data-tour="terminal"]', '[aria-label="Dock"] [aria-label="Terminal"]'],
  },
  {
    title: 'Theme',
    body: 'Switch between dark and light here. Settings has all four themes.',
    targets: ['[data-tour="theme"]'],
  },
];

const PADDING = 6;
const CARD_WIDTH = 300;

const findTarget = (selectors: string[]) => {
  for (const selector of selectors) {
    const matches = Array.from(document.querySelectorAll<HTMLElement>(selector));
    const visible = matches.reverse().find((el) => el.offsetParent !== null || el.getClientRects().length > 0);
    if (visible) return visible;
  }
  return null;
};

export const TourLauncher = () => {
  const [dismissed, setDismissed] = useState(() => window.localStorage.getItem(TOUR_KEY) === '1');
  const [running, setRunning] = useState(false);

  const dismiss = useCallback(() => {
    window.localStorage.setItem(TOUR_KEY, '1');
    setDismissed(true);
    setRunning(false);
  }, []);

  if (dismissed) return null;
  if (running) return <CoachMarks onDone={dismiss} />;

  return (
    <div className="fixed bottom-[22px] right-4 z-[55] hidden items-center gap-0.5 rounded-md border border-border/70 bg-background/75 p-0.5 shadow-[var(--shadow-window)] backdrop-blur-md desk:flex">
      <button
        type="button"
        onClick={() => setRunning(true)}
        className="flex h-8 items-center gap-2 rounded px-3 text-[13px] font-medium text-primary-text hover:bg-surface-raised"
      >
        <Compass className="h-4 w-4 text-accent" aria-hidden="true" />
        Take the 30-second tour
      </button>
      <button
        type="button"
        aria-label="Dismiss tour"
        title="Dismiss tour"
        onClick={dismiss}
        className="flex h-8 w-8 items-center justify-center rounded text-muted-text hover:bg-surface-raised hover:text-primary-text"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};

const CoachMarks = ({ onDone }: { onDone: () => void }) => {
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const step = STEPS[index];
  const last = index === STEPS.length - 1;

  useEffect(() => {
    step.prepare?.();
  }, [step]);

  useLayoutEffect(() => {
    let frame = 0;
    const measure = () => setRect(findTarget(step.targets)?.getBoundingClientRect() ?? null);
    frame = requestAnimationFrame(() => {
      measure();
      cardRef.current?.focus();
    });
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', measure);
    };
  }, [step]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onDone();
    if (e.key === 'ArrowRight') {
      if (last) onDone();
      else setIndex(index + 1);
    }
    if (e.key === 'ArrowLeft' && index > 0) setIndex(index - 1);
  };

  const card = cardPosition(rect);

  return (
    <div className="fixed inset-0 z-[90]" onKeyDown={onKeyDown}>
      {rect ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed rounded-lg ring-2 ring-accent transition-all duration-200"
          style={{
            left: rect.left - PADDING,
            top: rect.top - PADDING,
            width: rect.width + PADDING * 2,
            height: rect.height + PADDING * 2,
            boxShadow: '0 0 0 9999px rgb(0 0 0 / 0.55)',
          }}
        />
      ) : (
        <div aria-hidden="true" className="fixed inset-0 bg-black/55" />
      )}
      <div
        ref={cardRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        className="fixed rounded-lg border border-border bg-surface p-4 shadow-[var(--shadow-window)] outline-none"
        style={{ width: CARD_WIDTH, ...card }}
      >
        <p className="meta-label">
          Step {index + 1} of {STEPS.length}
        </p>
        <h2 id="tour-title" className="mt-1 text-base font-semibold text-primary-text">
          {step.title}
        </h2>
        <p className="mt-1 text-sm text-secondary-text">{step.body}</p>
        <div className="mt-4 flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={onDone}>
            Skip
          </Button>
          <div className="flex gap-2">
            {index > 0 && (
              <Button size="sm" onClick={() => setIndex(index - 1)}>
                Back
              </Button>
            )}
            <Button variant="primary" size="sm" onClick={() => (last ? onDone() : setIndex(index + 1))}>
              {last ? 'Done' : 'Next'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

/** Places the card below the target when there is room, otherwise above, clamped to the viewport. */
const cardPosition = (rect: DOMRect | null): React.CSSProperties => {
  const margin = 12;
  if (!rect) return { left: `calc(50% - ${CARD_WIDTH / 2}px)`, top: '40%' };
  const left = Math.min(Math.max(margin, rect.left + rect.width / 2 - CARD_WIDTH / 2), window.innerWidth - CARD_WIDTH - margin);
  const roomBelow = window.innerHeight - rect.bottom;
  return roomBelow > 200 ? { left, top: rect.bottom + PADDING + margin } : { left, bottom: window.innerHeight - rect.top + PADDING + margin };
};
