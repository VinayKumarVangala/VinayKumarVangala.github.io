export interface SearchStep {
  array: number[];
  target: number;
  /** Index being examined. */
  probe?: number;
  low?: number;
  high?: number;
  /** Index of the target once found, -1 when the search ends without it. */
  found?: number;
  comparisons: number;
  note: string;
}

export function* linearSearch(array: number[], target: number): Generator<SearchStep> {
  let comparisons = 0;
  for (let i = 0; i < array.length; i++) {
    comparisons += 1;
    yield { array, target, probe: i, comparisons, note: `Check position ${i}: ${array[i]}` };
    if (array[i] === target) {
      yield { array, target, probe: i, found: i, comparisons, note: `Found ${target} at position ${i}` };
      return;
    }
  }
  yield { array, target, found: -1, comparisons, note: `${target} is not in the array` };
}

/** Binary search over a sorted array, showing the low, mid and high pointers. */
export function* binarySearch(array: number[], target: number): Generator<SearchStep> {
  let low = 0;
  let high = array.length - 1;
  let comparisons = 0;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    comparisons += 1;
    yield { array, target, probe: mid, low, high, comparisons, note: `Middle of [${low}, ${high}] is ${array[mid]}` };
    if (array[mid] === target) {
      yield { array, target, probe: mid, low, high, found: mid, comparisons, note: `Found ${target} at position ${mid}` };
      return;
    }
    if (array[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  yield { array, target, low, high, found: -1, comparisons, note: `${target} is not in the array` };
}
