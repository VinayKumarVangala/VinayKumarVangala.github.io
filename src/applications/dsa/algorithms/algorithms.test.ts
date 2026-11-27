import { describe, it, expect } from 'vitest';
import { randomArray } from '@/lib/random';
import { SORTS, collectSteps, bubbleSort } from './sorting';
import { binarySearch, linearSearch } from './searching';
import { astar, bfs, cellOf, dfs, dijkstra, neighbours, sampleGrid, type Grid } from './pathfinding';
import { buildTree, deleteSteps, inorderKeys, insertSteps, layoutTree, searchSteps, traversalSteps } from './bst';
import { SAMPLE_OPERATIONS, linearSteps } from './linear';
import { createSlidingWindow, createTokenBucket, generateRequests, simulate } from './rateLimiters';

const last = <T,>(list: T[]) => list[list.length - 1];

describe('sorting', () => {
  const inputs = [randomArray(24, 1), randomArray(17, 2), [5, 4, 3, 2, 1], [1, 2, 3], [7], [], [3, 3, 1, 3]];

  for (const [name, sort] of Object.entries(SORTS)) {
    it(`${name} sort sorts and ends with every index marked sorted`, () => {
      for (const input of inputs) {
        const steps = collectSteps(sort(input));
        const final = last(steps);
        expect(final.array).toEqual([...input].sort((a, b) => a - b));
        expect(final.sorted).toEqual(input.map((_, i) => i));
        expect(input).toEqual(input.slice());
      }
    });

    it(`${name} sort never decreases its counters`, () => {
      const steps = collectSteps(sort(randomArray(16, 9)));
      for (let i = 1; i < steps.length; i++) {
        expect(steps[i].comparisons).toBeGreaterThanOrEqual(steps[i - 1].comparisons);
        expect(steps[i].swaps).toBeGreaterThanOrEqual(steps[i - 1].swaps);
      }
    });
  }

  it('bubble sort on sorted input makes one pass and no swaps', () => {
    const final = last(collectSteps(bubbleSort([1, 2, 3, 4, 5])));
    expect(final.swaps).toBe(0);
    expect(final.comparisons).toBe(4);
  });

  it('does not mutate the input array', () => {
    const input = [3, 1, 2];
    collectSteps(SORTS.quick(input));
    expect(input).toEqual([3, 1, 2]);
  });
});

describe('searching', () => {
  const sorted = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91];

  it('binary search finds a present value in at most log2(n) + 1 probes', () => {
    const final = last(collectSteps(binarySearch(sorted, 23)));
    expect(final.found).toBe(5);
    expect(final.comparisons).toBeLessThanOrEqual(Math.floor(Math.log2(sorted.length)) + 1);
  });

  it('binary search reports a missing value', () => {
    expect(last(collectSteps(binarySearch(sorted, 13))).found).toBe(-1);
  });

  it('linear search checks every element before giving up', () => {
    const final = last(collectSteps(linearSearch(sorted, 100)));
    expect(final.found).toBe(-1);
    expect(final.comparisons).toBe(sorted.length);
    expect(last(collectSteps(linearSearch(sorted, 8))).found).toBe(2);
  });
});

describe('pathfinding', () => {
  const open = (width: number, height: number): Grid => ({ width, height, walls: new Set(), start: 0, goal: width * height - 1 });

  it('BFS finds a shortest path on an open grid', () => {
    const result = bfs(open(6, 4));
    expect(result.path.length).toBe(6 + 4 - 1);
    expect(result.path[0]).toBe(0);
    expect(last(result.path)).toBe(23);
  });

  it('Dijkstra and A* agree with BFS on unweighted grids, and A* explores no more cells', () => {
    const grid = sampleGrid();
    const [b, d, a] = [bfs(grid), dijkstra(grid), astar(grid)];
    expect(d.cost).toBe(b.cost);
    expect(a.cost).toBe(d.cost);
    expect(a.visitOrder.length).toBeLessThanOrEqual(d.visitOrder.length);
  });

  it('DFS finds a valid path, not necessarily the shortest', () => {
    const grid = sampleGrid();
    const { path } = dfs(grid);
    expect(path[0]).toBe(grid.start);
    expect(last(path)).toBe(grid.goal);
    for (let i = 1; i < path.length; i++) expect(neighbours(grid, path[i - 1])).toContain(path[i]);
  });

  it('paths never cross walls and report unreachable goals', () => {
    const grid = sampleGrid();
    expect(dijkstra(grid).path.some((cell) => grid.walls.has(cell))).toBe(false);
    const walled: Grid = { ...open(5, 5), walls: new Set([3, 8, 13, 18, 23]), goal: 4 };
    const result = bfs(walled);
    expect(result.path).toEqual([]);
    expect(last(result.steps).note).toBe('No path to the goal');
  });

  it('weighted routing detours around congestion when it is cheaper', () => {
    const grid: Grid = { ...open(7, 3), start: cellOf({ width: 7 }, 1, 0), goal: cellOf({ width: 7 }, 1, 6) };
    const straight = dijkstra(grid);
    expect(straight.cost).toBe(6);
    const congested: Grid = { ...grid, costs: new Map([[cellOf(grid, 1, 3), 8]]) };
    const rerouted = dijkstra(congested);
    expect(rerouted.path).not.toContain(cellOf(grid, 1, 3));
    expect(rerouted.cost).toBe(8);
  });
});

describe('binary search tree', () => {
  const keys = [50, 30, 70, 20, 40, 60, 80];

  it('in-order traversal is sorted after inserts', () => {
    const tree = buildTree(keys);
    expect(inorderKeys(tree)).toEqual([...keys].sort((a, b) => a - b));
    expect(last(collectSteps(traversalSteps(tree, 'preorder'))).output).toEqual([50, 30, 20, 40, 70, 60, 80]);
    expect(last(collectSteps(traversalSteps(tree, 'postorder'))).output).toEqual([20, 40, 30, 60, 80, 70, 50]);
  });

  it('insert walks the right path and adds the key', () => {
    const steps = collectSteps(insertSteps(buildTree(keys), 65));
    expect(last(steps).path).toEqual([50, 70, 60, 65]);
    expect(inorderKeys(last(steps).tree)).toContain(65);
  });

  it('search reports found and missing keys', () => {
    expect(last(collectSteps(searchSteps(buildTree(keys), 60))).note).toBe('Found 60');
    expect(last(collectSteps(searchSteps(buildTree(keys), 65))).note).toBe('65 is not in the tree');
  });

  it('delete keeps the tree ordered, including a node with two children', () => {
    for (const key of [20, 30, 50]) {
      const final = last(collectSteps(deleteSteps(buildTree(keys), key))).tree;
      expect(inorderKeys(final)).toEqual(keys.filter((k) => k !== key).sort((a, b) => a - b));
    }
  });

  it('layout gives each node a unique column in in-order position', () => {
    const nodes = layoutTree(buildTree(keys));
    expect(nodes.map((n) => n.key)).toEqual([20, 30, 40, 50, 60, 70, 80]);
    expect(nodes.find((n) => n.key === 50)!.depth).toBe(0);
  });
});

describe('stack and queue', () => {
  const outputs = (kind: 'stack' | 'queue') =>
    collectSteps(linearSteps(kind, SAMPLE_OPERATIONS))
      .filter((s) => s.note.includes('returned'))
      .map((s) => s.output);

  it('a stack is last in, first out', () => {
    expect(outputs('stack')).toEqual([31, 18, 7, 12]);
  });

  it('a queue is first in, first out', () => {
    expect(outputs('queue')).toEqual([12, 7, 31, 18]);
  });

  it('reports underflow instead of throwing', () => {
    const steps = collectSteps(linearSteps('stack', [{ op: 'pop' }]));
    expect(last(steps).note).toContain('underflow');
  });
});

describe('rate limiters', () => {
  it('token bucket allows a burst up to capacity, then the refill rate', () => {
    const allow = createTokenBucket({ capacity: 5, refillPerSecond: 2 });
    const burst = Array.from({ length: 8 }, () => allow(0));
    expect(burst.filter(Boolean)).toHaveLength(5);
    expect(allow(499)).toBe(false);
    expect(allow(1000)).toBe(true);
  });

  it('sliding window never accepts more than the limit in any window', () => {
    const requests = generateRequests(1, 10_000, 3);
    const { allowed } = simulate(requests, createSlidingWindow({ limit: 10, windowMs: 1000 }));
    for (let i = 0; i < allowed.length; i++) {
      const inWindow = allowed.filter((t) => t > allowed[i] - 1000 && t <= allowed[i]);
      expect(inWindow.length).toBeLessThanOrEqual(10);
    }
  });

  it('attack traffic is mostly dropped while normal traffic passes', () => {
    const limiter = () => createTokenBucket({ capacity: 10, refillPerSecond: 8 });
    const calm = simulate(generateRequests(0, 10_000, 1), limiter());
    const attack = simulate(generateRequests(1, 10_000, 1), limiter());
    expect(calm.dropped.length / (calm.allowed.length + calm.dropped.length)).toBeLessThan(0.1);
    expect(attack.dropped.length).toBeGreaterThan(attack.allowed.length);
  });

  it('request generation is reproducible from its seed', () => {
    expect(generateRequests(0.5, 2000, 42)).toEqual(generateRequests(0.5, 2000, 42));
  });
});
