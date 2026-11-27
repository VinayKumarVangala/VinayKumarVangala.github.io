export type TopicKind = 'sort' | 'search' | 'grid' | 'bst' | 'linear';

export interface Complexity {
  best: string;
  average: string;
  worst: string;
  space: string;
}

export interface Topic {
  id: string;
  label: string;
  group: 'Sorting' | 'Searching' | 'Pathfinding' | 'Trees' | 'Linear structures';
  kind: TopicKind;
  complexity: Complexity;
  summary: string;
}

export const TOPICS: Topic[] = [
  { id: 'bubble', label: 'Bubble sort', group: 'Sorting', kind: 'sort', summary: 'Swap adjacent pairs until a pass makes no swaps.', complexity: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)' } },
  { id: 'insertion', label: 'Insertion sort', group: 'Sorting', kind: 'sort', summary: 'Grow a sorted prefix by sliding each new element into place.', complexity: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)' } },
  { id: 'selection', label: 'Selection sort', group: 'Sorting', kind: 'sort', summary: 'Pick the minimum of the unsorted part and move it to the front.', complexity: { best: 'O(n²)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)' } },
  { id: 'merge', label: 'Merge sort', group: 'Sorting', kind: 'sort', summary: 'Sort each half, then merge the two sorted halves.', complexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)' } },
  { id: 'quick', label: 'Quick sort', group: 'Sorting', kind: 'sort', summary: 'Partition around a pivot (Lomuto, last element), then sort each side.', complexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n²)', space: 'O(log n)' } },
  { id: 'heap', label: 'Heap sort', group: 'Sorting', kind: 'sort', summary: 'Build a max-heap, then repeatedly move the maximum to the end.', complexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(1)' } },
  { id: 'linear-search', label: 'Linear search', group: 'Searching', kind: 'search', summary: 'Check every element in order.', complexity: { best: 'O(1)', average: 'O(n)', worst: 'O(n)', space: 'O(1)' } },
  { id: 'binary-search', label: 'Binary search', group: 'Searching', kind: 'search', summary: 'Halve a sorted range each step using low, mid and high.', complexity: { best: 'O(1)', average: 'O(log n)', worst: 'O(log n)', space: 'O(1)' } },
  { id: 'bfs', label: 'Breadth-first search', group: 'Pathfinding', kind: 'grid', summary: 'Explore in rings; shortest path on unweighted grids.', complexity: { best: 'O(V + E)', average: 'O(V + E)', worst: 'O(V + E)', space: 'O(V)' } },
  { id: 'dfs', label: 'Depth-first search', group: 'Pathfinding', kind: 'grid', summary: 'Follow one branch as far as it goes; finds a path, not the shortest.', complexity: { best: 'O(V + E)', average: 'O(V + E)', worst: 'O(V + E)', space: 'O(V)' } },
  { id: 'dijkstra', label: "Dijkstra's algorithm", group: 'Pathfinding', kind: 'grid', summary: 'Settle the nearest unsettled cell first; handles weights.', complexity: { best: 'O(E log V)', average: 'O(E log V)', worst: 'O(E log V)', space: 'O(V)' } },
  { id: 'astar', label: 'A* search', group: 'Pathfinding', kind: 'grid', summary: 'Dijkstra guided by a Manhattan-distance estimate of what remains.', complexity: { best: 'O(E)', average: 'O(E log V)', worst: 'O(E log V)', space: 'O(V)' } },
  { id: 'bst', label: 'Binary search tree', group: 'Trees', kind: 'bst', summary: 'Smaller keys go left, larger go right. Insert, search, delete and traverse.', complexity: { best: 'O(log n)', average: 'O(log n)', worst: 'O(n)', space: 'O(n)' } },
  { id: 'stack', label: 'Stack', group: 'Linear structures', kind: 'linear', summary: 'Last in, first out: push and pop at the same end.', complexity: { best: 'O(1)', average: 'O(1)', worst: 'O(1)', space: 'O(n)' } },
  { id: 'queue', label: 'Queue', group: 'Linear structures', kind: 'linear', summary: 'First in, first out: enqueue at the back, dequeue at the front.', complexity: { best: 'O(1)', average: 'O(1)', worst: 'O(1)', space: 'O(n)' } },
];

export const TOPIC_GROUPS = Array.from(new Set(TOPICS.map((t) => t.group)));
