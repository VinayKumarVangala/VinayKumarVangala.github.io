import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Visualizers } from './Visualizers';
import { SystemsDemos } from './SystemsDemos';
import { PracticeLog } from './PracticeLog';

type View = 'visualizers' | 'systems' | 'practice';

const VIEWS: Array<{ id: View; label: string }> = [
  { id: 'visualizers', label: 'Visualizers' },
  { id: 'systems', label: 'Systems demos' },
  { id: 'practice', label: 'Practice log' },
];

export const DSAApp = () => {
  const [view, setView] = useState<View>('visualizers');
  return (
    <div className="flex h-full flex-col">
      <div role="tablist" aria-label="DSA Lab" className="flex shrink-0 gap-1 overflow-x-auto border-b border-border px-3">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            type="button"
            role="tab"
            id={`dsa-tab-${v.id}`}
            aria-selected={view === v.id}
            aria-controls={`dsa-panel-${v.id}`}
            onClick={() => setView(v.id)}
            className={cn(
              '-mb-px whitespace-nowrap border-b-2 px-3 py-2 font-mono text-xs uppercase tracking-[0.06em] transition-colors',
              view === v.id ? 'border-accent text-primary-text' : 'border-transparent text-muted-text hover:text-primary-text',
            )}
          >
            {v.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`dsa-panel-${view}`} aria-labelledby={`dsa-tab-${view}`} className="min-h-0 flex-1 overflow-y-auto">
        {view === 'visualizers' && <Visualizers />}
        {view === 'systems' && <SystemsDemos />}
        {view === 'practice' && <PracticeLog />}
      </div>
    </div>
  );
};
