/** Textbook reference implementations in Java, shown in the inspector. Labelled as references, not as solutions. */
export const JAVA_REFERENCE: Record<string, string> = {
  bubble: `static void bubbleSort(int[] a) {
    for (int end = a.length - 1; end > 0; end--) {
        boolean swapped = false;
        for (int i = 0; i < end; i++) {
            if (a[i] > a[i + 1]) {
                int t = a[i]; a[i] = a[i + 1]; a[i + 1] = t;
                swapped = true;
            }
        }
        if (!swapped) return;
    }
}`,
  insertion: `static void insertionSort(int[] a) {
    for (int i = 1; i < a.length; i++) {
        int key = a[i], j = i - 1;
        while (j >= 0 && a[j] > key) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = key;
    }
}`,
  selection: `static void selectionSort(int[] a) {
    for (int i = 0; i < a.length - 1; i++) {
        int min = i;
        for (int j = i + 1; j < a.length; j++)
            if (a[j] < a[min]) min = j;
        int t = a[i]; a[i] = a[min]; a[min] = t;
    }
}`,
  merge: `static void mergeSort(int[] a, int lo, int hi) {
    if (lo >= hi) return;
    int mid = (lo + hi) >>> 1;
    mergeSort(a, lo, mid);
    mergeSort(a, mid + 1, hi);
    int[] tmp = new int[hi - lo + 1];
    int i = lo, j = mid + 1, k = 0;
    while (i <= mid && j <= hi) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];
    while (i <= mid) tmp[k++] = a[i++];
    while (j <= hi) tmp[k++] = a[j++];
    System.arraycopy(tmp, 0, a, lo, tmp.length);
}`,
  quick: `static void quickSort(int[] a, int lo, int hi) {
    if (lo >= hi) return;
    int pivot = a[hi], store = lo;
    for (int i = lo; i < hi; i++) {
        if (a[i] < pivot) {
            int t = a[i]; a[i] = a[store]; a[store] = t;
            store++;
        }
    }
    int t = a[store]; a[store] = a[hi]; a[hi] = t;
    quickSort(a, lo, store - 1);
    quickSort(a, store + 1, hi);
}`,
  heap: `static void heapSort(int[] a) {
    int n = a.length;
    for (int i = n / 2 - 1; i >= 0; i--) siftDown(a, i, n);
    for (int end = n - 1; end > 0; end--) {
        int t = a[0]; a[0] = a[end]; a[end] = t;
        siftDown(a, 0, end);
    }
}

static void siftDown(int[] a, int root, int size) {
    while (2 * root + 1 < size) {
        int child = 2 * root + 1;
        if (child + 1 < size && a[child + 1] > a[child]) child++;
        if (a[root] >= a[child]) return;
        int t = a[root]; a[root] = a[child]; a[child] = t;
        root = child;
    }
}`,
  'linear-search': `static int linearSearch(int[] a, int target) {
    for (int i = 0; i < a.length; i++)
        if (a[i] == target) return i;
    return -1;
}`,
  'binary-search': `static int binarySearch(int[] a, int target) {
    int low = 0, high = a.length - 1;
    while (low <= high) {
        int mid = (low + high) >>> 1;
        if (a[mid] == target) return mid;
        if (a[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}`,
  bfs: `static int[] bfs(List<List<Integer>> graph, int start, int goal) {
    int[] parent = new int[graph.size()];
    Arrays.fill(parent, -2);
    Deque<Integer> queue = new ArrayDeque<>(List.of(start));
    parent[start] = -1;
    while (!queue.isEmpty()) {
        int node = queue.poll();
        if (node == goal) break;
        for (int next : graph.get(node)) {
            if (parent[next] != -2) continue;
            parent[next] = node;
            queue.add(next);
        }
    }
    return parent; // walk back from goal to rebuild the path
}`,
  dfs: `static boolean dfs(List<List<Integer>> graph, int node, int goal, boolean[] seen, Deque<Integer> path) {
    seen[node] = true;
    path.addLast(node);
    if (node == goal) return true;
    for (int next : graph.get(node))
        if (!seen[next] && dfs(graph, next, goal, seen, path)) return true;
    path.removeLast();
    return false;
}`,
  dijkstra: `static int[] dijkstra(List<List<int[]>> graph, int source) {
    int[] dist = new int[graph.size()];
    Arrays.fill(dist, Integer.MAX_VALUE);
    dist[source] = 0;
    PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(e -> e[1]));
    pq.add(new int[] { source, 0 });
    while (!pq.isEmpty()) {
        int[] top = pq.poll();
        int node = top[0];
        if (top[1] > dist[node]) continue;
        for (int[] edge : graph.get(node)) {
            int next = edge[0], candidate = dist[node] + edge[1];
            if (candidate < dist[next]) {
                dist[next] = candidate;
                pq.add(new int[] { next, candidate });
            }
        }
    }
    return dist;
}`,
  astar: `// Same as Dijkstra, but the queue is ordered by g + h,
// where h is an admissible estimate (Manhattan distance on a grid).
static int heuristic(int r1, int c1, int r2, int c2) {
    return Math.abs(r1 - r2) + Math.abs(c1 - c2);
}

PriorityQueue<int[]> open = new PriorityQueue<>(
    Comparator.comparingInt(e -> e[1] + heuristic(row(e[0]), col(e[0]), goalRow, goalCol)));`,
  bst: `class Node { int key; Node left, right; Node(int k) { key = k; } }

static Node insert(Node root, int key) {
    if (root == null) return new Node(key);
    if (key < root.key) root.left = insert(root.left, key);
    else if (key > root.key) root.right = insert(root.right, key);
    return root;
}

static Node delete(Node root, int key) {
    if (root == null) return null;
    if (key < root.key) root.left = delete(root.left, key);
    else if (key > root.key) root.right = delete(root.right, key);
    else {
        if (root.left == null) return root.right;
        if (root.right == null) return root.left;
        Node s = root.right;
        while (s.left != null) s = s.left;
        root.key = s.key;
        root.right = delete(root.right, s.key);
    }
    return root;
}`,
  stack: `Deque<Integer> stack = new ArrayDeque<>();
stack.push(12);           // add to the top
int top = stack.peek();   // read the top
int value = stack.pop();  // remove the top`,
  queue: `Queue<Integer> queue = new ArrayDeque<>();
queue.offer(12);           // enqueue at the back
int front = queue.peek();  // read the front
int value = queue.poll();  // dequeue from the front`,
};
