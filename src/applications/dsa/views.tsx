import { useRef } from 'react';
import type { SortStep } from './algorithms/sorting';
import type { SearchStep } from './algorithms/searching';
import { rowCol, type Grid, type PathStep } from './algorithms/pathfinding';
import { layoutTree, type BstStep } from './algorithms/bst';
import type { LinearKind, LinearStep } from './algorithms/linear';
import { cn } from '@/lib/utils';

const STATE = {
  idle: 'color-mix(in srgb, var(--color-secondary-text) 45%, transparent)',
  compare: 'var(--state-compare)',
  swap: 'var(--state-swap)',
  sorted: 'var(--state-sorted)',
  pivot: 'var(--state-pivot)',
};

export const Legend = ({ items }: { items: Array<[string, string]> }) => (
  <ul className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-muted-text" aria-label="Legend">
    {items.map(([label, color]) => (
      <li key={label} className="flex items-center gap-1.5">
        <span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm" style={{ background: color }} />
        {label}
      </li>
    ))}
  </ul>
);

export const SORT_LEGEND: Array<[string, string]> = [
  ['compare', STATE.compare],
  ['swap / write', STATE.swap],
  ['pivot / minimum', STATE.pivot],
  ['sorted', STATE.sorted],
];

export const SortView = ({ step }: { step: SortStep }) => {
  const max = Math.max(1, ...step.array);
  const sorted = new Set(step.sorted);
  const colorFor = (i: number) => {
    if (step.swap?.includes(i)) return STATE.swap;
    if (step.compare?.includes(i)) return STATE.compare;
    if (step.pivot === i) return STATE.pivot;
    if (sorted.has(i)) return STATE.sorted;
    return STATE.idle;
  };
  const showValues = step.array.length <= 24;
  return (
    <svg viewBox="0 0 100 60" preserveAspectRatio="none" className="h-full w-full" role="img" aria-label={`Array: ${step.array.join(', ')}`}>
      {step.array.map((value, i) => {
        const width = 100 / step.array.length;
        const height = (value / max) * 54;
        return (
          <g key={i}>
            <rect x={i * width + width * 0.12} y={60 - height} width={width * 0.76} height={height} rx={0.4} fill={colorFor(i)} />
            {showValues && (
              <text
                x={i * width + width / 2}
                y={58 - height}
                textAnchor="middle"
                className="fill-[var(--color-secondary-text)] font-mono"
                style={{ fontSize: 2.2 }}
              >
                {value}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};

export const SearchView = ({ step }: { step: SearchStep }) => (
  <div className="flex h-full flex-col justify-center gap-3 overflow-x-auto">
    <p className="font-mono text-xs text-secondary-text">
      target <span className="text-primary-text">{step.target}</span>
    </p>
    <ol className="flex gap-1" aria-label="Array">
      {step.array.map((value, i) => {
        const outside = step.low !== undefined && step.high !== undefined && (i < step.low || i > step.high);
        const found = step.found === i;
        const probing = step.probe === i;
        return (
          <li key={i} className="flex w-9 shrink-0 flex-col items-center gap-1">
            <span
              className={cn(
                'flex h-9 w-9 items-center justify-center rounded border font-mono text-xs transition-colors',
                found
                  ? 'border-[var(--state-sorted)] bg-[var(--state-sorted)] text-[var(--color-background)]'
                  : probing
                    ? 'border-[var(--state-compare)] bg-[var(--state-compare)] text-[var(--color-background)]'
                    : 'border-border bg-surface text-primary-text',
                outside && 'opacity-30',
              )}
            >
              {value}
            </span>
            <span className="h-4 font-mono text-[10px] text-accent">
              {[i === step.low && 'lo', i === step.probe && step.low !== undefined && 'mid', i === step.high && 'hi'].filter(Boolean).join(' ')}
            </span>
          </li>
        );
      })}
    </ol>
  </div>
);

export const GRID_LEGEND: Array<[string, string]> = [
  ['start', 'var(--state-sorted)'],
  ['goal', 'var(--state-swap)'],
  ['visited', 'color-mix(in srgb, var(--color-accent) 22%, transparent)'],
  ['frontier', 'color-mix(in srgb, var(--state-compare) 55%, transparent)'],
  ['path', 'var(--color-accent)'],
  ['wall', 'var(--color-border)'],
];

export const CONGESTION_FILL = 'color-mix(in srgb, var(--state-compare) 35%, transparent)';

export interface GridViewProps {
  grid: Grid;
  step?: PathStep;
  visitOrder?: number[];
  onToggle?: (cell: number) => void;
  label: string;
}

/** Grid board; dragging across cells toggles them through `onToggle` (walls or congestion). */
export const GridView = ({ grid, step, visitOrder = [], onToggle, label }: GridViewProps) => {
  const painting = useRef<Set<number> | null>(null);
  const visited = new Set(visitOrder.slice(0, step?.visited ?? 0));
  const frontier = new Set(step?.frontier ?? []);
  const path = new Set(step?.path ?? []);
  const cells = Array.from({ length: grid.width * grid.height }, (_, i) => i);

  const fillFor = (cell: number) => {
    if (cell === grid.start) return 'var(--state-sorted)';
    if (cell === grid.goal) return 'var(--state-swap)';
    if (grid.walls.has(cell)) return 'var(--color-border)';
    if (path.has(cell)) return 'var(--color-accent)';
    if (cell === step?.current) return 'var(--state-compare)';
    if (frontier.has(cell)) return 'color-mix(in srgb, var(--state-compare) 55%, transparent)';
    if (visited.has(cell)) return 'color-mix(in srgb, var(--color-accent) 22%, transparent)';
    const cost = grid.costs?.get(cell);
    if (cost) return 'color-mix(in srgb, var(--state-compare) 35%, transparent)';
    return 'color-mix(in srgb, var(--color-secondary-text) 12%, transparent)';
  };

  const paint = (cell: number) => {
    if (!onToggle || !painting.current || painting.current.has(cell) || cell === grid.start || cell === grid.goal) return;
    painting.current.add(cell);
    onToggle(cell);
  };

  const cellAt = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const col = Math.floor(((e.clientX - rect.left) / rect.width) * grid.width);
    const row = Math.floor(((e.clientY - rect.top) / rect.height) * grid.height);
    if (col < 0 || row < 0 || col >= grid.width || row >= grid.height) return null;
    return row * grid.width + col;
  };

  return (
    <svg
      viewBox={`0 0 ${grid.width} ${grid.height}`}
      className={cn('h-full w-full', onToggle && 'cursor-crosshair touch-none')}
      role="img"
      aria-label={label}
      onPointerDown={(e) => {
        if (!onToggle) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        painting.current = new Set();
        const cell = cellAt(e);
        if (cell !== null) paint(cell);
      }}
      onPointerMove={(e) => {
        const cell = cellAt(e);
        if (cell !== null) paint(cell);
      }}
      onPointerUp={() => {
        painting.current = null;
      }}
    >
      {cells.map((cell) => {
        const [row, col] = rowCol(grid, cell);
        return <rect key={cell} x={col + 0.04} y={row + 0.04} width={0.92} height={0.92} rx={0.12} fill={fillFor(cell)} />;
      })}
    </svg>
  );
};

export const BstView = ({ step }: { step: BstStep }) => {
  const nodes = layoutTree(step.tree);
  const byKey = new Map(nodes.map((n) => [n.key, n]));
  const columns = Math.max(1, nodes.length);
  const depth = Math.max(1, ...nodes.map((n) => n.depth + 1));
  const x = (rank: number) => ((rank + 0.5) / columns) * 100;
  const y = (d: number) => 8 + (d / Math.max(1, depth - 1 || 1)) * 44;
  const onPath = new Set(step.path);
  return (
    <div className="flex h-full flex-col gap-2">
      <svg viewBox="0 0 100 62" className="min-h-0 w-full flex-1" role="img" aria-label={`Tree in order: ${nodes.map((n) => n.key).join(', ') || 'empty'}`}>
        {nodes.map((n) =>
          n.parent !== undefined ? (
            <line
              key={`e-${n.key}`}
              x1={x(byKey.get(n.parent)!.x)}
              y1={y(byKey.get(n.parent)!.depth)}
              x2={x(n.x)}
              y2={y(n.depth)}
              stroke={onPath.has(n.key) && onPath.has(n.parent) ? 'var(--state-compare)' : 'var(--color-border)'}
              strokeWidth={0.5}
            />
          ) : null,
        )}
        {nodes.map((n) => {
          const highlighted = step.highlight === n.key;
          return (
            <g key={n.key}>
              <circle
                cx={x(n.x)}
                cy={y(n.depth)}
                r={3.6}
                fill={highlighted ? 'var(--state-compare)' : step.output.includes(n.key) ? 'var(--state-sorted)' : 'var(--color-surface-raised)'}
                stroke={onPath.has(n.key) ? 'var(--state-compare)' : 'var(--color-border)'}
                strokeWidth={0.5}
              />
              <text x={x(n.x)} y={y(n.depth) + 1.1} textAnchor="middle" className="font-mono" style={{ fontSize: 3 }} fill={highlighted ? 'var(--color-background)' : 'var(--color-primary-text)'}>
                {n.key}
              </text>
            </g>
          );
        })}
        {!nodes.length && (
          <text x={50} y={31} textAnchor="middle" fill="var(--color-muted-text)" style={{ fontSize: 3 }}>
            Empty tree
          </text>
        )}
      </svg>
      {step.output.length > 0 && <p className="font-mono text-xs text-secondary-text">output: {step.output.join(', ')}</p>}
    </div>
  );
};

export const LinearView = ({ step, kind }: { step: LinearStep; kind: LinearKind }) => (
  <div className="flex h-full flex-col items-center justify-center gap-3">
    <ol
      aria-label={kind === 'stack' ? 'Stack, top last' : 'Queue, front first'}
      className={cn('flex gap-1.5', kind === 'stack' ? 'flex-col-reverse items-center' : 'flex-row')}
    >
      {step.items.map((value, i) => (
        <li
          key={`${i}-${value}`}
          className={cn(
            'flex h-10 w-16 items-center justify-center rounded border font-mono text-sm',
            step.highlight === i ? 'border-[var(--state-compare)] bg-[var(--state-compare)] text-[var(--color-background)]' : 'border-border bg-surface text-primary-text',
          )}
        >
          {value}
        </li>
      ))}
      {!step.items.length && <li className="font-mono text-xs text-muted-text">empty</li>}
    </ol>
    <p className="font-mono text-[11px] text-muted-text">{kind === 'stack' ? 'top is at the top' : 'front is on the left, back on the right'}</p>
  </div>
);
