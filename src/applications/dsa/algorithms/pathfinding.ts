/** Grid pathfinding (BFS, DFS, Dijkstra, A*) as step generators. Cells are numbered row * width + column. */

export interface Grid {
  width: number;
  height: number;
  walls: Set<number>;
  /** Extra cost to enter a cell (congestion). Missing means 1. */
  costs?: Map<number, number>;
  start: number;
  goal: number;
}

export interface PathStep {
  /** Cells visited so far, in order. The visualizer slices `visitOrder` to this length. */
  visited: number;
  frontier: number[];
  current?: number;
  path?: number[];
  cost?: number;
  note: string;
}

export interface PathRun {
  steps: PathStep[];
  visitOrder: number[];
  path: number[];
  cost: number;
}

export const cellOf = (grid: Pick<Grid, 'width'>, row: number, col: number) => row * grid.width + col;
export const rowCol = (grid: Pick<Grid, 'width'>, cell: number) => [Math.floor(cell / grid.width), cell % grid.width] as const;

export const neighbours = (grid: Grid, cell: number) => {
  const [row, col] = rowCol(grid, cell);
  const result: number[] = [];
  const candidates: Array<[number, number]> = [
    [row - 1, col],
    [row, col + 1],
    [row + 1, col],
    [row, col - 1],
  ];
  for (const [r, c] of candidates) {
    if (r < 0 || c < 0 || r >= grid.height || c >= grid.width) continue;
    const next = cellOf(grid, r, c);
    if (!grid.walls.has(next)) result.push(next);
  }
  return result;
};

const stepCost = (grid: Grid, cell: number) => grid.costs?.get(cell) ?? 1;

const manhattan = (grid: Grid, a: number, b: number) => {
  const [ar, ac] = rowCol(grid, a);
  const [br, bc] = rowCol(grid, b);
  return Math.abs(ar - br) + Math.abs(ac - bc);
};

const rebuild = (cameFrom: Map<number, number>, goal: number) => {
  const path = [goal];
  let cell = goal;
  while (cameFrom.has(cell)) {
    cell = cameFrom.get(cell)!;
    path.unshift(cell);
  }
  return path;
};

const pathCost = (grid: Grid, path: number[]) => path.slice(1).reduce((sum, cell) => sum + stepCost(grid, cell), 0);

/** Binary min-heap keyed by priority; ties broken by insertion order so runs are deterministic. */
class MinHeap {
  private items: Array<{ cell: number; priority: number; order: number }> = [];
  private counter = 0;

  get size() {
    return this.items.length;
  }

  push(cell: number, priority: number) {
    this.items.push({ cell, priority, order: this.counter++ });
    let i = this.items.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (!this.before(i, parent)) break;
      [this.items[i], this.items[parent]] = [this.items[parent], this.items[i]];
      i = parent;
    }
  }

  pop() {
    const top = this.items[0];
    const last = this.items.pop()!;
    if (this.items.length) {
      this.items[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let best = i;
        if (l < this.items.length && this.before(l, best)) best = l;
        if (r < this.items.length && this.before(r, best)) best = r;
        if (best === i) break;
        [this.items[i], this.items[best]] = [this.items[best], this.items[i]];
        i = best;
      }
    }
    return top.cell;
  }

  cells() {
    return this.items.map((item) => item.cell);
  }

  private before(a: number, b: number) {
    const x = this.items[a];
    const y = this.items[b];
    return x.priority < y.priority || (x.priority === y.priority && x.order < y.order);
  }
}

type Strategy = 'bfs' | 'dfs' | 'dijkstra' | 'astar';

const run = (grid: Grid, strategy: Strategy): PathRun => {
  const steps: PathStep[] = [];
  const visitOrder: number[] = [];
  const seen = new Set<number>();
  const cameFrom = new Map<number, number>();
  const finish = (found: boolean): PathRun => {
    const path = found ? rebuild(cameFrom, grid.goal) : [];
    const cost = found ? pathCost(grid, path) : Infinity;
    steps.push({
      visited: visitOrder.length,
      frontier: [],
      path,
      cost: found ? cost : undefined,
      note: found ? `Reached the goal: ${path.length} cells, cost ${cost}` : 'No path to the goal',
    });
    return { steps, visitOrder, path, cost };
  };

  if (strategy === 'bfs' || strategy === 'dfs') {
    const frontier = [grid.start];
    seen.add(grid.start);
    while (frontier.length) {
      const current = strategy === 'bfs' ? frontier.shift()! : frontier.pop()!;
      visitOrder.push(current);
      steps.push({ visited: visitOrder.length, frontier: [...frontier], current, note: `Visit cell ${current}` });
      if (current === grid.goal) return finish(true);
      for (const next of neighbours(grid, current)) {
        if (seen.has(next)) continue;
        seen.add(next);
        cameFrom.set(next, current);
        frontier.push(next);
      }
    }
    return finish(false);
  }

  const distance = new Map<number, number>([[grid.start, 0]]);
  const heap = new MinHeap();
  heap.push(grid.start, strategy === 'astar' ? manhattan(grid, grid.start, grid.goal) : 0);
  while (heap.size) {
    const current = heap.pop();
    if (seen.has(current)) continue;
    seen.add(current);
    visitOrder.push(current);
    steps.push({
      visited: visitOrder.length,
      frontier: heap.cells().filter((c) => !seen.has(c)),
      current,
      note: `Settle cell ${current} at distance ${distance.get(current)}`,
    });
    if (current === grid.goal) return finish(true);
    for (const next of neighbours(grid, current)) {
      const candidate = distance.get(current)! + stepCost(grid, next);
      if (candidate < (distance.get(next) ?? Infinity)) {
        distance.set(next, candidate);
        cameFrom.set(next, current);
        heap.push(next, candidate + (strategy === 'astar' ? manhattan(grid, next, grid.goal) : 0));
      }
    }
  }
  return finish(false);
};

export const bfs = (grid: Grid) => run(grid, 'bfs');
export const dfs = (grid: Grid) => run(grid, 'dfs');
export const dijkstra = (grid: Grid) => run(grid, 'dijkstra');
export const astar = (grid: Grid) => run(grid, 'astar');

export const PATHFINDERS: Record<string, (grid: Grid) => PathRun> = { bfs, dfs, dijkstra, astar };

/** A sample board: a couple of wall runs with gaps, so every algorithm has something to route around. */
export const sampleGrid = (width = 28, height = 14): Grid => {
  const walls = new Set<number>();
  const wallColumn = (col: number, gapRow: number) => {
    for (let row = 1; row < height - 1; row++) if (Math.abs(row - gapRow) > 1) walls.add(row * width + col);
  };
  wallColumn(Math.floor(width / 3), height - 3);
  wallColumn(Math.floor((2 * width) / 3), 2);
  return { width, height, walls, start: cellOf({ width }, Math.floor(height / 2), 2), goal: cellOf({ width }, Math.floor(height / 2), width - 3) };
};
