import { useWindowStore } from '@/stores/windowStore';
import { useEntrance } from '@/lib/useEntrance';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { cn } from '@/lib/utils';
import { IntroBlock } from './IntroBlock';
import { NowWidget } from './NowWidget';
import { ClockWidget } from './ClockWidget';
import { ActivityWidget } from './ActivityWidget';
import { CountsWidget } from './CountsWidget';
import { NoteWidget } from './NoteWidget';
import { DesktopIcons } from './DesktopIcons';

const WIDGET_STAGGER_MS = 40;
const WIDGET_START_MS = 650;

/** The desktop itself: intro on the left, live widgets on the right. Stays mounted under windows. */
export const Landing = () => {
  const entrance = useEntrance();
  const reducedMotion = useReducedMotion();
  const windowsVisible = useWindowStore((s) => s.windows.some((w) => w.isOpen && !w.isMinimized));

  const widgetMotion = (i: number) =>
    entrance ? { className: 'rise-in', style: { animationDelay: `${WIDGET_START_MS + i * WIDGET_STAGGER_MS}ms` } } : {};

  const widgets = [
    <NowWidget key="now" {...widgetMotion(0)} />,
    <ClockWidget key="clock" {...widgetMotion(1)} />,
    <ActivityWidget key="activity" {...widgetMotion(2)} />,
    <CountsWidget key="counts" {...widgetMotion(3)} />,
    <NoteWidget key="note" {...widgetMotion(4)} />,
  ];

  return (
    <main
      aria-label="Desktop"
      className="absolute inset-x-0 bottom-16 top-12 z-10 overflow-y-auto overflow-x-hidden desk:bottom-[88px] desk:overflow-hidden"
    >
      <div className="absolute left-4 top-4 hidden desk:block">
        <DesktopIcons />
      </div>

      <div className="flex min-h-full flex-col gap-8 px-5 py-8 md:px-10 desk:flex-row desk:items-center desk:justify-between desk:gap-12 desk:py-0 desk:pl-[max(8vw,120px)] desk:pr-[5vw]">
        <div className="desk:max-w-[55%] desk:flex-[0_1_55%]">
          <IntroBlock entrance={entrance} paused={windowsVisible} reducedMotion={reducedMotion} />
        </div>
        <aside
          aria-label="Widgets"
          className={cn(
            '-mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-2 md:-mx-10 md:px-10',
            '[&>*]:w-[280px] [&>*]:shrink-0 [&>*]:snap-start',
            // The column scrolls on its own when the viewport is too short for every widget.
            'desk:-mx-2 desk:max-h-[calc(100vh-152px)] desk:w-[min(35%,396px)] desk:flex-col desk:overflow-y-auto desk:overflow-x-hidden desk:px-2 desk:py-2 desk:[&>*]:w-auto',
          )}
        >
          {widgets.map((widget) => (
            <WidgetSlot key={widget.key}>{widget}</WidgetSlot>
          ))}
        </aside>
      </div>

      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none fixed inset-0 z-[5] bg-background transition-opacity duration-200',
          windowsVisible ? 'opacity-50' : 'opacity-0',
        )}
      />
    </main>
  );
};

/** Wraps each widget so empty widgets (Activity without data) leave no gap in the column. */
const WidgetSlot = ({ children }: { children: React.ReactNode }) => <div className="empty:hidden">{children}</div>;
