import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Shuffle, SkipBack, SkipForward } from 'lucide-react';
import { SegmentedControl, Select, Slider } from '@/components/controls';
import { Button } from '@/components/shared/Button';
import { Tooltip } from '@/components/shared/Tooltip';
import { randomArray } from '@/lib/random';
import { useElementWidth } from '@/lib/useElementWidth';
import { cn } from '@/lib/utils';
import { SORTS, collectSteps, type SortStep } from './algorithms/sorting';
import { binarySearch, linearSearch, type SearchStep } from './algorithms/searching';
import { PATHFINDERS, sampleGrid, type Grid, type PathRun } from './algorithms/pathfinding';
import { buildTree, deleteSteps, insertSteps, searchSteps, traversalSteps, type BstNode, type BstStep, type Traversal } from './algorithms/bst';
import { SAMPLE_OPERATIONS, linearSteps, type LinearOperation, type LinearStep } from './algorithms/linear';
import { TOPICS, TOPIC_GROUPS, type Topic } from './catalog';
import { JAVA_REFERENCE } from './javaReference';
import { usePlayback } from './usePlayback';
import { BstView, GRID_LEGEND, GridView, Legend, LinearView, SORT_LEGEND, SearchView, SortView } from './views';

type BstOperation = 'insert' | 'search' | 'delete' | 'traverse';

const INITIAL_KEYS = [50, 30, 70, 20, 40, 60, 80];

interface Stat {
  label: string;
  value: string | number;
}

const isTyping = (target: EventTarget | null) => target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);

export const Visualizers = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const wide = useElementWidth(rootRef) >= 960;
  const [topicId, setTopicId] = useState('bubble');
  const topic = TOPICS.find((t) => t.id === topicId)!;

  const [size, setSize] = useState(20);
  const [seed, setSeed] = useState(7);
  const [grid, setGrid] = useState<Grid>(() => sampleGrid());
  const [tree, setTree] = useState<BstNode | null>(() => buildTree(INITIAL_KEYS));
  const [bstOperation, setBstOperation] = useState<BstOperation>('insert');
  const [traversal, setTraversal] = useState<Traversal>('inorder');
  const [bstKey, setBstKey] = useState(65);
  const [bstRun, setBstRun] = useState<BstStep[] | null>(null);
  const [operations, setOperations] = useState<LinearOperation[]>(SAMPLE_OPERATIONS);
  const [inspectorTab, setInspectorTab] = useState<'run' | 'java'>('run');

  const searchArray = useMemo(() => Array.from(new Set(randomArray(size, seed, 1, 99))).sort((a, b) => a - b), [size, seed]);
  const [target, setTarget] = useState<number>(searchArray[Math.floor(searchArray.length * 0.7)]);
  useEffect(() => setTarget(searchArray[Math.floor(searchArray.length * 0.7)]), [searchArray]);

  const sortSteps = useMemo<SortStep[]>(() => (topic.kind === 'sort' ? collectSteps(SORTS[topic.id](randomArray(size, seed))) : []), [topic, size, seed]);
  const searchSteps_ = useMemo<SearchStep[]>(
    () => (topic.kind === 'search' ? collectSteps((topic.id === 'binary-search' ? binarySearch : linearSearch)(searchArray, target)) : []),
    [topic, searchArray, target],
  );
  const pathRun = useMemo<PathRun | null>(() => (topic.kind === 'grid' ? PATHFINDERS[topic.id](grid) : null), [topic, grid]);
  const linearRun = useMemo<LinearStep[]>(() => (topic.kind === 'linear' ? collectSteps(linearSteps(topic.id as 'stack' | 'queue', operations)) : []), [topic, operations]);
  const bstSteps = useMemo<BstStep[]>(() => bstRun ?? [{ tree, path: [], output: [], note: 'Pick an operation and press Run' }], [bstRun, tree]);

  const steps: unknown[] =
    topic.kind === 'sort' ? sortSteps : topic.kind === 'search' ? searchSteps_ : topic.kind === 'grid' ? pathRun!.steps : topic.kind === 'bst' ? bstSteps : linearRun;

  const playback = usePlayback(steps.length, steps);
  const index = playback.index;
  const { seek } = playback;
  const playbackRef = useRef(playback);
  playbackRef.current = playback;

  // Adding a stack or queue operation jumps straight to the newest state.
  useEffect(() => {
    if (topic.kind === 'linear') seek(linearRun.length - 1);
  }, [topic.kind, linearRun, seek]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e.target) || !rootRef.current?.closest('[data-window-id]')?.contains(document.activeElement)) return;
      const controls = playbackRef.current;
      if (e.key === ' ') {
        e.preventDefault();
        controls.toggle();
      } else if (e.key === 'ArrowRight' && !e.altKey) {
        e.preventDefault();
        controls.next();
      } else if (e.key === 'ArrowLeft' && !e.altKey) {
        e.preventDefault();
        controls.previous();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const runBst = () => {
    const generator =
      bstOperation === 'insert'
        ? insertSteps(tree, bstKey)
        : bstOperation === 'search'
          ? searchSteps(tree, bstKey)
          : bstOperation === 'delete'
            ? deleteSteps(tree, bstKey)
            : traversalSteps(tree, traversal);
    const run = collectSteps(generator);
    setBstRun(run);
    if (bstOperation === 'insert' || bstOperation === 'delete') setTree(run[run.length - 1].tree);
  };

  const { canvas, stats, note, legend } = describe(topic, index, {
    sortSteps,
    searchSteps: searchSteps_,
    pathRun,
    grid,
    bstSteps,
    linearRun,
    onToggleWall: (cell) =>
      setGrid((g) => {
        const walls = new Set(g.walls);
        if (walls.has(cell)) walls.delete(cell);
        else walls.add(cell);
        return { ...g, walls };
      }),
  });

  const topicPicker = wide ? (
    <nav aria-label="Algorithms" className="overflow-y-auto border-r border-border p-2">
      {TOPIC_GROUPS.map((group) => (
        <div key={group} className="mb-3">
          <p className="meta-label px-2 pb-1">{group}</p>
          <ul>
            {TOPICS.filter((t) => t.group === group).map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  aria-current={t.id === topicId ? 'page' : undefined}
                  onClick={() => setTopicId(t.id)}
                  className={cn(
                    'w-full rounded px-2 py-1.5 text-left font-mono text-[13px] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent',
                    t.id === topicId ? 'bg-surface-raised text-accent' : 'text-secondary-text hover:bg-surface-raised/60 hover:text-primary-text',
                  )}
                >
                  {t.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  ) : (
    <div className="border-b border-border p-3">
      <Select label="Algorithm" hideLabel value={topicId} onChange={setTopicId} options={TOPICS.map((t) => ({ value: t.id, label: `${t.group}: ${t.label}` }))} />
    </div>
  );

  const controls = (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-border px-4 py-3">
      <div className="flex items-center gap-1" role="group" aria-label="Playback">
        <ControlButton label="Step back (Left)" onClick={playback.previous} disabled={index === 0}>
          <SkipBack className="h-4 w-4" />
        </ControlButton>
        <ControlButton label={playback.playing ? 'Pause (Space)' : 'Play (Space)'} onClick={playback.toggle} primary>
          {playback.playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </ControlButton>
        <ControlButton label="Step forward (Right)" onClick={playback.next} disabled={playback.atEnd}>
          <SkipForward className="h-4 w-4" />
        </ControlButton>
        <ControlButton label="Reset" onClick={playback.reset}>
          <RotateCcw className="h-4 w-4" />
        </ControlButton>
      </div>
      <div className="w-36">
        <Slider label="Speed" value={playback.speed} min={1} max={40} onChange={playback.setSpeed} format={(v) => `${v}/s`} />
      </div>
      {(topic.kind === 'sort' || topic.kind === 'search') && (
        <>
          <div className="w-36">
            <Slider label="Size" value={size} min={6} max={48} onChange={setSize} />
          </div>
          <Button size="sm" onClick={() => setSeed((s) => (s * 48271) % 2147483647)}>
            <Shuffle className="h-4 w-4" aria-hidden="true" /> Shuffle
          </Button>
          <span className="font-mono text-[11px] text-muted-text">seed {seed}</span>
        </>
      )}
      {topic.kind === 'search' && (
        <label className="flex items-center gap-2 text-sm text-secondary-text">
          Target
          <input
            type="number"
            value={target}
            onChange={(e) => setTarget(Number(e.target.value))}
            className="h-8 w-20 rounded-md border border-border bg-surface px-2 font-mono text-sm text-primary-text"
          />
        </label>
      )}
      {topic.kind === 'grid' && (
        <>
          <Button size="sm" onClick={() => setGrid(sampleGrid())}>
            Reset board
          </Button>
          <span className="text-xs text-muted-text">Drag on the board to add or remove walls.</span>
        </>
      )}
      {topic.kind === 'bst' && (
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            label="Operation"
            size="sm"
            value={bstOperation}
            onChange={setBstOperation}
            segments={[
              { value: 'insert', label: 'Insert' },
              { value: 'search', label: 'Search' },
              { value: 'delete', label: 'Delete' },
              { value: 'traverse', label: 'Traverse' },
            ]}
          />
          {bstOperation === 'traverse' ? (
            <Select
              label="Order"
              hideLabel
              value={traversal}
              onChange={setTraversal}
              options={[
                { value: 'inorder', label: 'In-order' },
                { value: 'preorder', label: 'Pre-order' },
                { value: 'postorder', label: 'Post-order' },
              ]}
            />
          ) : (
            <input
              type="number"
              aria-label="Key"
              value={bstKey}
              onChange={(e) => setBstKey(Number(e.target.value))}
              className="h-8 w-20 rounded-md border border-border bg-surface px-2 font-mono text-sm text-primary-text"
            />
          )}
          <Button size="sm" variant="primary" onClick={runBst}>
            Run
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setTree(buildTree(INITIAL_KEYS));
              setBstRun(null);
            }}
          >
            Reset tree
          </Button>
        </div>
      )}
      {topic.kind === 'linear' && (
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" onClick={() => setOperations((ops) => [...ops, { op: 'push', value: 10 + ((ops.length * 37) % 89) }])}>
            {topic.id === 'stack' ? 'Push' : 'Enqueue'}
          </Button>
          <Button size="sm" onClick={() => setOperations((ops) => [...ops, { op: 'pop' }])}>
            {topic.id === 'stack' ? 'Pop' : 'Dequeue'}
          </Button>
          <Button size="sm" onClick={() => setOperations((ops) => [...ops, { op: 'peek' }])}>
            Peek
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setOperations(SAMPLE_OPERATIONS)}>
            Reset
          </Button>
        </div>
      )}
    </div>
  );

  const inspector = (
    <aside aria-label="Inspector" className={cn('flex flex-col', wide ? 'min-h-0 border-l border-border' : 'shrink-0 border-t border-border')}>
      <div role="tablist" aria-label="Inspector" className="flex gap-1 border-b border-border px-3">
        {(
          [
            ['run', 'Run'],
            ['java', 'Reference implementation (Java)'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={inspectorTab === id}
            onClick={() => setInspectorTab(id)}
            className={cn(
              '-mb-px border-b-2 px-2 py-2 text-xs font-medium',
              inspectorTab === id ? 'border-accent text-primary-text' : 'border-transparent text-muted-text hover:text-primary-text',
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="min-h-0 flex-1 overflow-y-auto p-4">
        {inspectorTab === 'run' ? (
          <div className="flex flex-col gap-4">
            <div>
              <h3 className="text-sm font-semibold text-primary-text">{topic.label}</h3>
              <p className="text-[13px] text-secondary-text">{topic.summary}</p>
            </div>
            <dl className="grid grid-cols-2 gap-2">
              {[{ label: 'Step', value: `${index + 1} / ${steps.length}` }, ...stats].map((s) => (
                <div key={s.label} className="rounded border border-border bg-surface px-2 py-1.5">
                  <dt className="meta-label">{s.label}</dt>
                  <dd className="font-mono text-sm tabular-nums text-primary-text">{s.value}</dd>
                </div>
              ))}
            </dl>
            <p aria-live="polite" className="rounded border border-border bg-background px-3 py-2 font-mono text-xs text-primary-text">
              {note}
            </p>
            <table className="w-full font-mono text-xs">
              <caption className="meta-label pb-1 text-left">Complexity</caption>
              <tbody>
                {Object.entries(topic.complexity).map(([k, v]) => (
                  <tr key={k} className="border-b border-border/60 last:border-b-0">
                    <th scope="row" className="py-1 pr-3 text-left font-normal capitalize text-muted-text">
                      {k}
                    </th>
                    <td className="py-1 text-primary-text">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <p className="text-xs text-muted-text">A textbook reference implementation, for comparison with the animation.</p>
            <pre className="overflow-x-auto rounded border border-border bg-background p-3 font-mono text-[12px] leading-relaxed text-primary-text">
              <code>{JAVA_REFERENCE[topic.id]}</code>
            </pre>
          </div>
        )}
      </div>
    </aside>
  );

  return (
    <div ref={rootRef} className={cn('h-full', wide ? 'grid grid-cols-[200px_minmax(0,1fr)_300px]' : 'flex flex-col overflow-y-auto')}>
      {topicPicker}
      <section aria-label={`${topic.label} visualizer`} className={cn('flex min-w-0 flex-col', wide ? 'min-h-0' : 'shrink-0')}>
        <div className={cn('min-h-0 flex-1 p-4', !wide && 'h-[320px] flex-none')}>{canvas}</div>
        {legend && <div className="px-4 pb-2">{legend}</div>}
        {controls}
      </section>
      {inspector}
    </div>
  );
};

const ControlButton = ({
  label,
  onClick,
  disabled,
  primary,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  primary?: boolean;
  children: React.ReactNode;
}) => (
  <Tooltip text={label} side="top">
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'flex h-9 w-9 items-center justify-center rounded-md transition-colors disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent',
        primary ? 'bg-accent text-accent-contrast hover:bg-accent-hover' : 'border border-border text-secondary-text hover:bg-surface-raised hover:text-primary-text',
      )}
    >
      {children}
    </button>
  </Tooltip>
);

interface Runs {
  sortSteps: SortStep[];
  searchSteps: SearchStep[];
  pathRun: PathRun | null;
  grid: Grid;
  bstSteps: BstStep[];
  linearRun: LinearStep[];
  onToggleWall: (cell: number) => void;
}

/** What the canvas, inspector stats and caption show for the current topic and step. */
const describe = (topic: Topic, index: number, runs: Runs): { canvas: React.ReactNode; stats: Stat[]; note: string; legend?: React.ReactNode } => {
  switch (topic.kind) {
    case 'sort': {
      const step = runs.sortSteps[index];
      return {
        canvas: <SortView step={step} />,
        stats: [
          { label: 'Comparisons', value: step.comparisons },
          { label: topic.id === 'merge' ? 'Writes' : 'Swaps', value: step.swaps },
        ],
        note: step.note,
        legend: <Legend items={SORT_LEGEND} />,
      };
    }
    case 'search': {
      const step = runs.searchSteps[index];
      return {
        canvas: <SearchView step={step} />,
        stats: [
          { label: 'Comparisons', value: step.comparisons },
          { label: 'Result', value: step.found === undefined ? '...' : step.found === -1 ? 'not found' : `index ${step.found}` },
        ],
        note: step.note,
      };
    }
    case 'grid': {
      const run = runs.pathRun!;
      const step = run.steps[index];
      return {
        canvas: <GridView grid={runs.grid} step={step} visitOrder={run.visitOrder} onToggle={runs.onToggleWall} label={`${topic.label} on a grid`} />,
        stats: [
          { label: 'Visited', value: step.visited },
          { label: 'Frontier', value: step.frontier.length },
          { label: 'Path cost', value: step.cost ?? '...' },
        ],
        note: step.note,
        legend: <Legend items={GRID_LEGEND} />,
      };
    }
    case 'bst': {
      const step = runs.bstSteps[index];
      return {
        canvas: <BstView step={step} />,
        stats: [{ label: 'Path length', value: step.path.length }],
        note: step.note,
      };
    }
    case 'linear': {
      const step = runs.linearRun[index];
      return {
        canvas: <LinearView step={step} kind={topic.id as 'stack' | 'queue'} />,
        stats: [
          { label: 'Size', value: step.items.length },
          { label: 'Last output', value: step.output ?? '...' },
        ],
        note: step.note,
      };
    }
  }
};
