/** Stack (LIFO) and queue (FIFO) operations as step records. */

export type LinearKind = 'stack' | 'queue';

export type LinearOperation = { op: 'push'; value: number } | { op: 'pop' } | { op: 'peek' };

export interface LinearStep {
  items: number[];
  /** Index of the item just added, removed or read. */
  highlight?: number;
  /** Value returned by pop or peek. */
  output?: number;
  note: string;
}

const NAMES: Record<LinearKind, { push: string; pop: string }> = {
  stack: { push: 'push', pop: 'pop' },
  queue: { push: 'enqueue', pop: 'dequeue' },
};

export function* linearSteps(kind: LinearKind, operations: LinearOperation[]): Generator<LinearStep> {
  const items: number[] = [];
  const names = NAMES[kind];
  const head = () => (kind === 'stack' ? items.length - 1 : 0);
  yield { items: [], note: `Empty ${kind}` };
  for (const operation of operations) {
    if (operation.op === 'push') {
      items.push(operation.value);
      yield { items: [...items], highlight: items.length - 1, note: `${names.push}(${operation.value})` };
      continue;
    }
    if (!items.length) {
      yield { items: [], note: `${operation.op === 'peek' ? 'peek' : names.pop}() on an empty ${kind}: underflow` };
      continue;
    }
    const index = head();
    const value = items[index];
    if (operation.op === 'peek') {
      yield { items: [...items], highlight: index, output: value, note: `peek() returns ${value}` };
      continue;
    }
    yield { items: [...items], highlight: index, output: value, note: `${names.pop}() takes ${value}` };
    items.splice(index, 1);
    yield { items: [...items], output: value, note: `${names.pop}() returned ${value}` };
  }
}

/** A short scripted sequence that shows the difference between LIFO and FIFO. */
export const SAMPLE_OPERATIONS: LinearOperation[] = [
  { op: 'push', value: 12 },
  { op: 'push', value: 7 },
  { op: 'push', value: 31 },
  { op: 'peek' },
  { op: 'pop' },
  { op: 'push', value: 18 },
  { op: 'pop' },
  { op: 'pop' },
  { op: 'pop' },
  { op: 'pop' },
];
