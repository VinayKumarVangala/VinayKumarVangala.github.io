/** Immutable binary search tree with step generators for insert, search, delete and traversals. */

export interface BstNode {
  key: number;
  left: BstNode | null;
  right: BstNode | null;
}

export interface BstStep {
  tree: BstNode | null;
  highlight?: number;
  /** Keys on the path walked so far. */
  path: number[];
  /** Keys emitted by a traversal so far. */
  output: number[];
  note: string;
}

const node = (key: number, left: BstNode | null = null, right: BstNode | null = null): BstNode => ({ key, left, right });

export const inorderKeys = (tree: BstNode | null): number[] => (tree ? [...inorderKeys(tree.left), tree.key, ...inorderKeys(tree.right)] : []);

export const insertKey = (tree: BstNode | null, key: number): BstNode => {
  if (!tree) return node(key);
  if (key < tree.key) return node(tree.key, insertKey(tree.left, key), tree.right);
  if (key > tree.key) return node(tree.key, tree.left, insertKey(tree.right, key));
  return tree;
};

export const buildTree = (keys: number[]) => keys.reduce<BstNode | null>((tree, key) => insertKey(tree, key), null);

export function* insertSteps(tree: BstNode | null, key: number): Generator<BstStep> {
  const path: number[] = [];
  let cursor = tree;
  while (cursor) {
    path.push(cursor.key);
    if (key === cursor.key) {
      yield { tree, highlight: cursor.key, path: [...path], output: [], note: `${key} is already in the tree` };
      return;
    }
    const direction = key < cursor.key ? 'left' : 'right';
    yield { tree, highlight: cursor.key, path: [...path], output: [], note: `${key} ${direction === 'left' ? '<' : '>'} ${cursor.key}, go ${direction}` };
    cursor = direction === 'left' ? cursor.left : cursor.right;
  }
  const next = insertKey(tree, key);
  yield { tree: next, highlight: key, path: [...path, key], output: [], note: `Insert ${key} here` };
}

export function* searchSteps(tree: BstNode | null, key: number): Generator<BstStep> {
  const path: number[] = [];
  let cursor = tree;
  while (cursor) {
    path.push(cursor.key);
    if (key === cursor.key) {
      yield { tree, highlight: key, path: [...path], output: [], note: `Found ${key}` };
      return;
    }
    yield { tree, highlight: cursor.key, path: [...path], output: [], note: `${key} ${key < cursor.key ? '<' : '>'} ${cursor.key}, go ${key < cursor.key ? 'left' : 'right'}` };
    cursor = key < cursor.key ? cursor.left : cursor.right;
  }
  yield { tree, path, output: [], note: `${key} is not in the tree` };
}

const removeKey = (tree: BstNode | null, key: number): BstNode | null => {
  if (!tree) return null;
  if (key < tree.key) return node(tree.key, removeKey(tree.left, key), tree.right);
  if (key > tree.key) return node(tree.key, tree.left, removeKey(tree.right, key));
  if (!tree.left) return tree.right;
  if (!tree.right) return tree.left;
  let successor = tree.right;
  while (successor.left) successor = successor.left;
  return node(successor.key, tree.left, removeKey(tree.right, successor.key));
};

export function* deleteSteps(tree: BstNode | null, key: number): Generator<BstStep> {
  yield* searchSteps(tree, key);
  const keys = inorderKeys(tree);
  if (!keys.includes(key)) return;
  let target = tree;
  while (target && target.key !== key) target = key < target.key ? target.left : target.right;
  if (target?.left && target.right) {
    let successor = target.right;
    const path = [key];
    while (successor.left) {
      path.push(successor.key);
      successor = successor.left;
    }
    path.push(successor.key);
    yield { tree, highlight: successor.key, path, output: [], note: `Two children: replace ${key} with its successor ${successor.key}` };
  }
  yield { tree: removeKey(tree, key), path: [], output: [], note: `Deleted ${key}` };
}

export type Traversal = 'inorder' | 'preorder' | 'postorder';

export function* traversalSteps(tree: BstNode | null, order: Traversal): Generator<BstStep> {
  const output: number[] = [];
  function* visit(n: BstNode | null): Generator<BstStep> {
    if (!n) return;
    if (order === 'preorder') {
      output.push(n.key);
      yield { tree, highlight: n.key, path: [], output: [...output], note: `Visit ${n.key}` };
    }
    yield* visit(n.left);
    if (order === 'inorder') {
      output.push(n.key);
      yield { tree, highlight: n.key, path: [], output: [...output], note: `Visit ${n.key}` };
    }
    yield* visit(n.right);
    if (order === 'postorder') {
      output.push(n.key);
      yield { tree, highlight: n.key, path: [], output: [...output], note: `Visit ${n.key}` };
    }
  }
  yield* visit(tree);
  yield { tree, path: [], output: [...output], note: `${order} order: ${output.join(', ')}` };
}

/** x by in-order rank, y by depth: a readable layout for small trees. */
export const layoutTree = (tree: BstNode | null) => {
  const nodes: Array<{ key: number; x: number; depth: number; parent?: number }> = [];
  let rank = 0;
  const walk = (n: BstNode | null, depth: number, parent?: number) => {
    if (!n) return;
    walk(n.left, depth + 1, n.key);
    nodes.push({ key: n.key, x: rank++, depth, parent });
    walk(n.right, depth + 1, n.key);
  };
  walk(tree, 0);
  return nodes;
};
