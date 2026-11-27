/**
 * Sorting algorithms as generators of step records. Each step is a full snapshot,
 * so the visualizer can step backwards by index without re-running anything.
 */

export interface SortStep {
  array: number[];
  compare?: [number, number];
  swap?: [number, number];
  pivot?: number;
  sorted: number[];
  comparisons: number;
  swaps: number;
  note: string;
}

export type SortAlgorithm = (input: number[]) => Generator<SortStep>;

/** Tracks counters and the sorted set so each algorithm only describes what it does. */
class Recorder {
  comparisons = 0;
  swaps = 0;
  sorted = new Set<number>();

  constructor(public array: number[]) {}

  step(note: string, extra: Partial<Pick<SortStep, 'compare' | 'swap' | 'pivot'>> = {}): SortStep {
    return {
      array: [...this.array],
      sorted: [...this.sorted].sort((a, b) => a - b),
      comparisons: this.comparisons,
      swaps: this.swaps,
      note,
      ...extra,
    };
  }

  less(i: number, j: number) {
    this.comparisons += 1;
    return this.array[i] < this.array[j];
  }

  swapAt(i: number, j: number) {
    this.swaps += 1;
    [this.array[i], this.array[j]] = [this.array[j], this.array[i]];
  }

  markAll() {
    this.array.forEach((_, i) => this.sorted.add(i));
  }
}

export function* bubbleSort(input: number[]): Generator<SortStep> {
  const r = new Recorder([...input]);
  const n = r.array.length;
  for (let end = n - 1; end > 0; end--) {
    let swapped = false;
    for (let i = 0; i < end; i++) {
      yield r.step(`Compare positions ${i} and ${i + 1}`, { compare: [i, i + 1] });
      if (r.less(i + 1, i)) {
        r.swapAt(i, i + 1);
        swapped = true;
        yield r.step(`Swap: ${r.array[i + 1]} moves right`, { swap: [i, i + 1] });
      }
    }
    r.sorted.add(end);
    if (!swapped) break;
  }
  r.markAll();
  yield r.step('Sorted');
}

export function* insertionSort(input: number[]): Generator<SortStep> {
  const r = new Recorder([...input]);
  for (let i = 1; i < r.array.length; i++) {
    let j = i;
    while (j > 0) {
      yield r.step(`Compare ${r.array[j]} with the element to its left`, { compare: [j - 1, j] });
      if (!r.less(j, j - 1)) break;
      r.swapAt(j, j - 1);
      yield r.step(`Shift ${r.array[j - 1]} left`, { swap: [j - 1, j] });
      j -= 1;
    }
  }
  r.markAll();
  yield r.step('Sorted');
}

export function* selectionSort(input: number[]): Generator<SortStep> {
  const r = new Recorder([...input]);
  const n = r.array.length;
  for (let i = 0; i < n - 1; i++) {
    let min = i;
    for (let j = i + 1; j < n; j++) {
      yield r.step(`Is ${r.array[j]} smaller than the current minimum ${r.array[min]}?`, { compare: [min, j], pivot: min });
      if (r.less(j, min)) min = j;
    }
    if (min !== i) {
      r.swapAt(i, min);
      yield r.step(`Move minimum ${r.array[i]} to position ${i}`, { swap: [i, min] });
    }
    r.sorted.add(i);
  }
  r.markAll();
  yield r.step('Sorted');
}

export function* mergeSort(input: number[]): Generator<SortStep> {
  const r = new Recorder([...input]);

  function* sort(lo: number, hi: number): Generator<SortStep> {
    if (hi - lo < 1) return;
    const mid = Math.floor((lo + hi) / 2);
    yield* sort(lo, mid);
    yield* sort(mid + 1, hi);
    const left = r.array.slice(lo, mid + 1);
    const right = r.array.slice(mid + 1, hi + 1);
    let i = 0;
    let j = 0;
    for (let k = lo; k <= hi; k++) {
      if (i < left.length && j < right.length) {
        r.comparisons += 1;
        yield r.step(`Merge: compare ${left[i]} and ${right[j]}`, { compare: [lo + i, mid + 1 + j] });
      }
      const takeLeft = j >= right.length || (i < left.length && left[i] <= right[j]);
      r.array[k] = takeLeft ? left[i++] : right[j++];
      r.swaps += 1;
      yield r.step(`Write ${r.array[k]} to position ${k}`, { swap: [k, k] });
    }
  }

  yield* sort(0, r.array.length - 1);
  r.markAll();
  yield r.step('Sorted');
}

export function* quickSort(input: number[]): Generator<SortStep> {
  const r = new Recorder([...input]);

  function* sort(lo: number, hi: number): Generator<SortStep> {
    if (lo >= hi) {
      if (lo === hi) r.sorted.add(lo);
      return;
    }
    const pivotValue = r.array[hi];
    let store = lo;
    for (let i = lo; i < hi; i++) {
      yield r.step(`Is ${r.array[i]} smaller than pivot ${pivotValue}?`, { compare: [i, hi], pivot: hi });
      if (r.less(i, hi)) {
        if (i !== store) {
          r.swapAt(i, store);
          yield r.step(`Move ${r.array[store]} left of the pivot`, { swap: [i, store], pivot: hi });
        }
        store += 1;
      }
    }
    if (store !== hi) {
      r.swapAt(store, hi);
      yield r.step(`Place pivot ${pivotValue} at position ${store}`, { swap: [store, hi], pivot: store });
    }
    r.sorted.add(store);
    yield* sort(lo, store - 1);
    yield* sort(store + 1, hi);
  }

  yield* sort(0, r.array.length - 1);
  r.markAll();
  yield r.step('Sorted');
}

export function* heapSort(input: number[]): Generator<SortStep> {
  const r = new Recorder([...input]);
  const n = r.array.length;

  function* siftDown(start: number, end: number): Generator<SortStep> {
    let root = start;
    for (;;) {
      const left = 2 * root + 1;
      if (left > end) return;
      let largest = root;
      yield r.step(`Compare parent ${r.array[root]} with child ${r.array[left]}`, { compare: [root, left] });
      if (r.less(largest, left)) largest = left;
      const right = left + 1;
      if (right <= end) {
        yield r.step(`Compare with the other child ${r.array[right]}`, { compare: [largest, right] });
        if (r.less(largest, right)) largest = right;
      }
      if (largest === root) return;
      r.swapAt(root, largest);
      yield r.step(`Sift ${r.array[largest]} down`, { swap: [root, largest] });
      root = largest;
    }
  }

  for (let start = Math.floor(n / 2) - 1; start >= 0; start--) yield* siftDown(start, n - 1);
  for (let end = n - 1; end > 0; end--) {
    r.swapAt(0, end);
    r.sorted.add(end);
    yield r.step(`Move the maximum ${r.array[end]} to position ${end}`, { swap: [0, end] });
    yield* siftDown(0, end - 1);
  }
  r.markAll();
  yield r.step('Sorted');
}

export const SORTS: Record<string, SortAlgorithm> = {
  bubble: bubbleSort,
  insertion: insertionSort,
  selection: selectionSort,
  merge: mergeSort,
  quick: quickSort,
  heap: heapSort,
};

/** Runs a generator to completion, capped so a bug can never hang the UI. */
export const collectSteps = <T,>(generator: Generator<T>, limit = 25_000): T[] => {
  const steps: T[] = [];
  for (const step of generator) {
    steps.push(step);
    if (steps.length >= limit) break;
  }
  return steps;
};
