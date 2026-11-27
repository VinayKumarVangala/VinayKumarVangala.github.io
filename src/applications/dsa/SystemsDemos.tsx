import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { Slider } from '@/components/controls';
import { Button } from '@/components/shared/Button';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { createSlidingWindow, createTokenBucket, generateRequests, simulate, type SimulationResult } from './algorithms/rateLimiters';
import { cellOf, dijkstra, type Grid } from './algorithms/pathfinding';
import { CONGESTION_FILL, GridView, Legend } from './views';

const DURATION_MS = 10_000;
const CONGESTION_COST = 8;

const Disclaimer = ({ project }: { project: string }) => (
  <p className="rounded border border-border bg-background px-3 py-2 font-mono text-[11px] text-muted-text">
    Illustrative demo inspired by {project}. Not the project's code.
  </p>
);

const LimiterLane = ({ title, detail, result, elapsed }: { title: string; detail: string; result: SimulationResult; elapsed: number }) => {
  const allowed = result.allowed.filter((t) => t <= elapsed);
  const dropped = result.dropped.filter((t) => t <= elapsed);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <h4 className="text-sm font-semibold text-primary-text">
          {title} <span className="font-normal text-muted-text">{detail}</span>
        </h4>
        <span className="font-mono text-xs tabular-nums">
          <span className="text-[var(--state-sorted)]">{allowed.length} allowed</span>
          <span className="text-muted-text"> · </span>
          <span className="text-[var(--state-swap)]">{dropped.length} dropped</span>
        </span>
      </div>
      <svg viewBox={`0 0 ${DURATION_MS} 40`} preserveAspectRatio="none" className="h-12 w-full rounded border border-border bg-background" role="img" aria-label={`${title}: ${allowed.length} allowed, ${dropped.length} dropped`}>
        {allowed.map((t, i) => (
          <rect key={`a${i}`} x={t} y={4} width={24} height={14} fill="var(--state-sorted)" />
        ))}
        {dropped.map((t, i) => (
          <rect key={`d${i}`} x={t} y={22} width={24} height={14} fill="var(--state-swap)" />
        ))}
        <line x1={elapsed} x2={elapsed} y1={0} y2={40} stroke="var(--color-primary-text)" strokeWidth={12} opacity={0.5} />
      </svg>
    </div>
  );
};

export const RateLimiterDemo = () => {
  const reducedMotion = useReducedMotion();
  const [intensity, setIntensity] = useState(0.6);
  const [playing, setPlaying] = useState(!reducedMotion);
  const [elapsed, setElapsed] = useState(reducedMotion ? DURATION_MS : 0);
  const frame = useRef(0);

  const requests = useMemo(() => generateRequests(intensity, DURATION_MS, 11), [intensity]);
  const bucket = useMemo(() => simulate(requests, createTokenBucket({ capacity: 10, refillPerSecond: 8 })), [requests]);
  const window_ = useMemo(() => simulate(requests, createSlidingWindow({ limit: 8, windowMs: 1000 })), [requests]);

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    const tick = (now: number) => {
      // Read the frame delta now: the state updater may run later, after `last` has moved on.
      const delta = now - last;
      setElapsed((e) => {
        const next = e + delta;
        if (next >= DURATION_MS) {
          setPlaying(false);
          return DURATION_MS;
        }
        return next;
      });
      last = now;
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  }, [playing]);

  const restart = () => {
    setElapsed(reducedMotion ? DURATION_MS : 0);
    setPlaying(!reducedMotion);
  };

  return (
    <section aria-labelledby="rate-limiter-title" className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-5">
      <div>
        <h3 id="rate-limiter-title" className="card-title text-primary-text">
          Rate limiter sandbox
        </h3>
        <p className="text-sm text-secondary-text">Ten seconds of traffic against two limiters. Raise the intensity to turn normal traffic into a flood.</p>
      </div>
      <Disclaimer project="Gatekeeper" />
      <div className="flex flex-wrap items-end gap-4">
        <div className="w-72">
          <Slider
            label="Attack intensity"
            value={Math.round(intensity * 100)}
            min={0}
            max={100}
            step={5}
            format={(v) => `${v}% (${requests.length} requests)`}
            onChange={(v) => {
              setIntensity(v / 100);
              restart();
            }}
          />
        </div>
        <Button size="sm" onClick={() => (elapsed >= DURATION_MS ? restart() : setPlaying((p) => !p))}>
          {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
          {playing ? 'Pause' : elapsed >= DURATION_MS ? 'Replay' : 'Play'}
        </Button>
        <Button size="sm" variant="ghost" onClick={restart}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" /> Restart
        </Button>
        <span className="font-mono text-xs tabular-nums text-muted-text">{(elapsed / 1000).toFixed(1)} s / 10 s</span>
      </div>
      <LimiterLane title="Token bucket" detail="capacity 10, refills 8 per second" result={bucket} elapsed={elapsed} />
      <LimiterLane title="Sliding window" detail="at most 8 in any 1 s window" result={window_} elapsed={elapsed} />
      <Legend
        items={[
          ['allowed', 'var(--state-sorted)'],
          ['dropped', 'var(--state-swap)'],
        ]}
      />
    </section>
  );
};

const routingGrid = (): Grid => {
  const width = 26;
  const height = 12;
  const walls = new Set<number>();
  for (let row = 2; row < height - 2; row++) {
    for (const col of [6, 13, 19]) if (row !== 3 && row !== 8) walls.add(cellOf({ width }, row, col));
  }
  return { width, height, walls, costs: new Map(), start: cellOf({ width }, 5, 1), goal: cellOf({ width }, 6, width - 2) };
};

export const RoutingDemo = () => {
  const [grid, setGrid] = useState<Grid>(routingGrid);
  const route = useMemo(() => dijkstra(grid), [grid]);
  // Only the finished route is drawn; the search itself is the Visualizers tab's job.
  const finalStep = { ...route.steps[route.steps.length - 1], visited: 0 };

  const toggleCongestion = (cell: number) =>
    setGrid((g) => {
      if (g.walls.has(cell)) return g;
      const costs = new Map(g.costs);
      if (costs.has(cell)) costs.delete(cell);
      else costs.set(cell, CONGESTION_COST);
      return { ...g, costs };
    });

  return (
    <section aria-labelledby="routing-title" className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-5">
      <div>
        <h3 id="routing-title" className="card-title text-primary-text">
          Emergency routing
        </h3>
        <p className="text-sm text-secondary-text">
          The ambulance (left) needs the cheapest route to the hospital (right). Click or drag on the roads to add congestion; each congested block costs {CONGESTION_COST}{' '}
          instead of 1, and Dijkstra reroutes immediately.
        </p>
      </div>
      <Disclaimer project="Jeevan Setu" />
      <div className="aspect-[26/12] w-full">
        <GridView grid={grid} step={finalStep} onToggle={toggleCongestion} label="Road grid with the current route" />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Legend
          items={[
            ['ambulance', 'var(--state-sorted)'],
            ['hospital', 'var(--state-swap)'],
            ['route', 'var(--color-accent)'],
            ['congestion', CONGESTION_FILL],
            ['buildings', 'var(--color-border)'],
          ]}
        />
        <span className="font-mono text-xs tabular-nums text-secondary-text" aria-live="polite">
          {route.path.length ? `route: ${route.path.length - 1} blocks, cost ${route.cost}` : 'no route'}
        </span>
        <Button size="sm" variant="ghost" onClick={() => setGrid(routingGrid())}>
          Clear congestion
        </Button>
      </div>
    </section>
  );
};

export const SystemsDemos = () => (
  <div className="mx-auto flex max-w-4xl flex-col gap-5 p-5">
    <RateLimiterDemo />
    <RoutingDemo />
  </div>
);
