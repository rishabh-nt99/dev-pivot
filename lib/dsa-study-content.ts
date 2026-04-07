import { BLIND_75 } from "@/lib/constants";
import type { DsaCategory, DsaProblem, DsaStudyContent } from "@/lib/types";

const HINTS_BY_ID: Record<string, { pattern: string; hint: string }> = {
  "b75-001": { pattern: "Hashing", hint: "Use a HashMap to store `(target - nums[i])` as the key and `i` as the value. This allows O(1) lookups for the complement." },
  "b75-002": { pattern: "Sliding Window", hint: "Keep track of the `minPrice` seen so far. For each new price, calculate the potential profit and update `maxProfit`." },
  "b75-003": { pattern: "Hashing", hint: "Use a Set to keep track of seen numbers. If `set.has(num)` returns true, you've found a duplicate." },
  "b75-004": { pattern: "Prefix/Suffix Products", hint: "Do two passes. First pass: calculate prefix products. Second pass: multiply by suffix products while traversing backwards." },
  "b75-005": { pattern: "Kadane's Algorithm", hint: "Iterate through the array, adding the current number to a running sum. If the sum becomes negative, reset it to zero." },
  "b75-006": { pattern: "Dynamic Programming", hint: "Track both `maxProduct` and `minProduct` at each step, because a negative number can flip a small product into a large one." },
  "b75-007": { pattern: "Binary Search", hint: "Compare `mid` with the rightmost element. If `nums[mid] > nums[right]`, the pivot is to the right." },
  "b75-008": { pattern: "Binary Search", hint: "Identify which half (left or right) is sorted, then check if the target lies within that sorted range." },
  "b75-009": { pattern: "Two Pointers", hint: "Sort the array. Fix one number and use two pointers (left/right) to find the remaining two that sum to the negative of the fixed number." },
  "b75-010": { pattern: "Two Pointers", hint: "Use pointers at both ends. Move the pointer pointing to the shorter height inward to maximize the potential area." },
  "b75-011": { pattern: "Two Pointers", hint: "Track `leftMax` and `rightMax`. The water above a bar is `min(leftMax, rightMax) - height`." },
  "b75-012": { pattern: "Intervals", hint: "Sort by start time. If `current.start <= previous.end`, merge them by updating the end time to `max(prev.end, curr.end)`." },
  "b75-013": { pattern: "Bit Manipulation", hint: "Use XOR (`^`) for addition without carry and AND (`&`) shifted left by 1 for the carry." },
  "b75-014": { pattern: "Bit Manipulation", hint: "Use `n & (n - 1)` in a loop; this operation removes the rightmost set bit in every iteration." },
  "b75-015": { pattern: "Dynamic Programming", hint: "The number of set bits for `i` is `dp[i >> 1] + (i & 1)`." },
  "b75-016": { pattern: "XOR / Math", hint: "XOR all numbers from 0 to n, then XOR with all numbers in the array. The result is the missing number." },
  "b75-017": { pattern: "Bit Manipulation", hint: "Iterate 32 times, shifting the result left and ORing the rightmost bit of the input." },
  "b75-018": { pattern: "Dynamic Programming", hint: "This is Fibonacci. The ways to reach step `n` is `ways(n-1) + ways(n-2)`." },
  "b75-019": { pattern: "Dynamic Programming", hint: "Create a 1D DP array of size `amount + 1`. For each coin, update all reachable amounts: `dp[i] = min(dp[i], 1 + dp[i - coin])`." },
  "b75-020": { pattern: "Dynamic Programming", hint: "Maintain a DP array where `dp[i]` is the LIS ending at `i`. For each `i`, check all `j < i`." },
  "b75-021": { pattern: "Dynamic Programming", hint: "Use a 2D grid. If `text1[i] == text2[j]`, `dp[i][j] = 1 + dp[i-1][j-1]`, else `max(dp[i-1][j], dp[i][j-1])`." },
  "b75-022": { pattern: "Trie / DP", hint: "Use DP where `dp[i]` is true if `s[0...i]` can be segmented. Check all suffixes against the dictionary." },
  "b75-023": { pattern: "Backtracking", hint: "Use DFS to explore combinations. Pass the current index to the next call to allow for element reuse." },
  "b75-024": { pattern: "Dynamic Programming", hint: "Maintain two variables: `rob` (including current) and `notRob` (excluding current). Transition: `newRob = notRob + nums[i]`." },
  "b75-025": { pattern: "Dynamic Programming", hint: "Run the House Robber logic twice: once excluding the first house, once excluding the last house. Take the max." },
  "b75-026": { pattern: "Dynamic Programming", hint: "Check one digit (1-9) and two digits (10-26) at each step. If valid, add to the total ways." },
  "b75-027": { pattern: "Dynamic Programming", hint: "A cell can be reached from above or from the left. `dp[i][j] = dp[i-1][j] + dp[i][j-1]`." },
  "b75-028": { pattern: "Greedy", hint: "Maintain a `maxReach` variable. If you ever find yourself at an index greater than `maxReach`, return false." },
  "b75-029": { pattern: "Linked List", hint: "Use `curr`, `prev`, and `next` pointers. In each step: `next = curr.next; curr.next = prev; prev = curr; curr = next`." },
  "b75-030": { pattern: "Fast & Slow Pointers", hint: "Move `slow` by 1 and `fast` by 2. If they meet, there is a cycle." },
  "b75-031": { pattern: "Two Pointers", hint: "Use a dummy head. Compare heads of both lists and attach the smaller one to the result list." },
  "b75-032": { pattern: "Heap / Divide & Conquer", hint: "Add the head of every list to a Min-Heap. Pop the smallest, and add its next node to the heap." },
  "b75-033": { pattern: "Two Pointers", hint: "Move a `fast` pointer `n` steps ahead. Then move `slow` and `fast` together until `fast` reaches the end." },
  "b75-034": { pattern: "Linked List", hint: "Find the middle, reverse the second half, then merge the two halves one by one." },
  "b75-035": { pattern: "Matrix", hint: "Use the first row and first column as markers to track which rows/cols need to be zeroed." },
  "b75-036": { pattern: "Matrix", hint: "Maintain four boundaries (top, bottom, left, right) and shrink them as you traverse each side." },
  "b75-037": { pattern: "Matrix", hint: "Transpose the matrix (swap `m[i][j]` with `m[j][i]`), then reverse each row." },
  "b75-038": { pattern: "Backtracking", hint: "Use DFS from every cell. Mark cells as visited (e.g., replace char with '#') and backtrack after exploration." },
  "b75-039": { pattern: "Sliding Window", hint: "Use a Map to store the last seen index of each char. If a char is repeated, shrink the window from the left." },
  "b75-040": { pattern: "Expand Around Center", hint: "For every index, treat it as a center (both for odd and even lengths) and expand outward as long as it's a palindrome." },
  "b75-041": { pattern: "Sliding Window", hint: "Expand `right` until all chars are found, then shrink `left` as much as possible while maintaining the property." },
  "b75-042": { pattern: "Hashing", hint: "Count frequencies of characters in both strings. If the frequency maps are identical, they are anagrams." },
  "b75-043": { pattern: "Hashing", hint: "Use a sorted version of the string or a character frequency count as a key in a HashMap." },
  "b75-044": { pattern: "Stack", hint: "Push opening brackets. When a closing bracket appears, pop from stack and check if it matches." },
  "b75-045": { pattern: "Two Pointers", hint: "Move pointers from both ends, skipping non-alphanumeric chars. Compare characters case-insensitively." },
  "b75-046": { pattern: "Design", hint: "Use a length-prefix or a unique delimiter (like `len + '# '`) to store and retrieve strings." },
  "b75-047": { pattern: "DFS", hint: "The depth is `1 + max(maxDepth(left), maxDepth(right))`." },
  "b75-048": { pattern: "DFS", hint: "Check if current values match, then recursively verify if `p.left == q.left` and `p.right == q.right`." },
  "b75-049": { pattern: "DFS", hint: "Swap `node.left` and `node.right`, then recursively call invert on both children." },
  "b75-050": { pattern: "DFS / DP", hint: "At each node, compute the max path through it (left + right + val). Return only the max single-sided path to the parent." },
  "b75-051": { pattern: "BFS", hint: "Use a queue. For each level, process all nodes currently in the queue and add their children." },
  "b75-052": { pattern: "DFS", hint: "Use preorder traversal. Represent null nodes with a special character (e.g., 'X') and join with commas." },
  "b75-053": { pattern: "DFS", hint: "For every node in the main tree, call an `isSameTree` helper function against the subRoot." },
  "b75-054": { pattern: "DFS", hint: "The first element in preorder is the root. Find its index in inorder to split left and right subtrees." },
  "b75-055": { pattern: "DFS", hint: "Pass a valid range `[min, max]` down the recursion. For left child, update max; for right child, update min." },
  "b75-056": { pattern: "DFS", hint: "Perform an in-order traversal (which visits nodes in sorted order) and stop at the `k`-th node." },
  "b75-057": { pattern: "DFS", hint: "If both `p` and `q` are smaller than current, move left. If both are larger, move right. Otherwise, current is the LCA." },
  "b75-058": { pattern: "BFS", hint: "Standard level order, but reverse the array of values for every odd-numbered level." },
  "b75-059": { pattern: "Heap / Bucket Sort", hint: "Count frequencies with a Map. Use bucket sort (where index is frequency) for O(n) or a Heap for O(n log k)." },
  "b75-060": { pattern: "Two Heaps", hint: "Use a Max-Heap for the small half and a Min-Heap for the large half. Keep their sizes balanced." },
  "b75-061": { pattern: "Heap", hint: "Maintain a Max-Heap of size `k`. If a new point is closer than the heap's top, replace it." },
  "b75-062": { pattern: "DFS / BFS", hint: "When you find a '1', increment count and use DFS to turn all connected '1's into '0's (sink the island)." },
  "b75-063": { pattern: "Graph / Hashing", hint: "Use a Map to link original nodes to their copies. Use DFS to clone neighbors, retrieving from Map if already cloned." },
  "b75-064": { pattern: "DFS / BFS", hint: "Work backwards: start DFS from the Pacific edge and the Atlantic edge. Find cells reachable from both." },
  "b75-065": { pattern: "Topological Sort", hint: "Detect a cycle in a directed graph. Use Kahn’s algorithm (in-degrees) or DFS (visiting/visited states)." },
  "b75-066": { pattern: "Union Find", hint: "Iterate through edges. If two nodes are already in the same set, that edge creates a cycle and is the redundant one." },
  "b75-067": { pattern: "Topological Sort", hint: "Compare adjacent words to find letter ordering. Build a graph of letters and perform a topological sort." },
  "b75-068": { pattern: "Trie", hint: "Each node should have an array of 26 children (or a map) and an `isEndOfWord` boolean flag." },
  "b75-069": { pattern: "Trie / Backtracking", hint: "Insert all dictionary words into a Trie. DFS the grid, pruning the search if the current prefix isn't in the Trie." },
  "b75-070": { pattern: "Greedy", hint: "Sort by end times. Always keep the interval that ends earliest to leave more room for others." },
  "b75-071": { pattern: "Intervals", hint: "Add all intervals ending before the new one, merge all overlapping ones, then add the rest." },
  "b75-072": { pattern: "Backtracking", hint: "For each element, you have two choices: include it in the current subset or don't." },
  "b75-073": { pattern: "Backtracking", hint: "Swap elements to generate permutations, or use a `used` boolean array to keep track of choices." },
  "b75-074": { pattern: "Design", hint: "Use a Doubly Linked List for ordering (most recent at head) and a HashMap for O(1) lookups to the nodes." },
  "b75-075": { pattern: "Topological Sort", hint: "Use Kahn's algorithm: repeatedly remove nodes with 0 in-degree and add them to the ordering." },
};


/** Sharper restated goals for common Blind 75 items — layered on category templates. */
const FOCUS_BY_ID: Partial<Record<string, string>> = {
  "b75-001":
    "Return **two distinct indices** `i`, `j` with `nums[i] + nums[j] === target` (exactly one valid pair exists).",
  "b75-002":
    "Pick one buy day and one later sell day on a price array to **maximize profit**, or output `0` if no gain is possible.",
  "b75-003":
    "Decide whether **any value appears more than once** in the array (often with `O(n)` time and space tradeoffs).",
  "b75-004":
    "Return an array where each position holds the **product of all other elements**—typically without using division.",
  "b75-005":
    "Find the **contiguous subarray** (non-empty) whose sum is as large as possible.",
  "b75-006":
    "Find the **maximum product** over contiguous subarrays—watch negative flips and zeros.",
  "b75-007":
    "Find the **minimum** in a rotated sorted array in sub-linear time (classic binary search variant).",
  "b75-008":
    "Return the **index of `target`** in a rotated sorted array, or `-1` if absent.",
  "b75-009":
    "Find all **unique triplets** that sum to zero—avoid duplicate triplets after sorting.",
  "b75-010":
    "With two heights, maximize **water trapped** between lines (area = width × min height).",
  "b75-011":
    "Given bar heights, compute **total trapped rainwater** between them.",
  "b75-012":
    "Merge **overlapping intervals** into disjoint intervals.",
  "b75-013":
    "Implement **integer addition** without `+` / `-` (bit tricks and carry).",
  "b75-014":
    "Count **set bits** in an unsigned integer’s binary representation.",
  "b75-015":
    "For each `i` from `0..n`, output **popcount(i)** in better than naive per value.",
  "b75-016":
    "Find the **single missing** number in `0..n` with `O(1)` extra space (XOR or math).",
  "b75-017":
    "Reverse the **32-bit** bits of an unsigned integer.",
  "b75-018":
    "Count ways to reach the top of a staircase taking **1 or 2** steps at a time.",
  "b75-019":
    "Minimum coins to reach `amount` with **unlimited** coin values (or report impossible).",
  "b75-020":
    "Length of the **longest strictly increasing** subsequence (not necessarily contiguous).",
  "b75-021":
    "Classic **LCS** length for two strings (or arrays).",
  "b75-022":
    "Segment `s` into words from a dictionary—**yes/no** or count, depending on variant.",
  "b75-023":
    "Collect combinations that sum to `target` with **reuse** allowed (combinations, not permutations).",
  "b75-024":
    "Maximize loot on a **linear street** without robbing two adjacent houses.",
  "b75-025":
    "Same as House Robber but houses form a **circle** (first and last adjacent).",
  "b75-026":
    "Count how many ways a digit string maps to **A–Z** letters (decode ways).",
  "b75-027":
    "Count paths from top-left to bottom-right with only **right/down** moves.",
  "b75-028":
    "Decide if you can reach the **last index** when each cell is max jump length.",
  "b75-029":
    "Reverse a singly linked list **iteratively and/or recursively**.",
  "b75-030":
    "Detect a **cycle** in a linked list (Floyd or hashing).",
  "b75-031":
    "Merge two **sorted** linked lists into one sorted list.",
  "b75-032":
    "Merge **`k` sorted** lists efficiently (heap or divide-and-conquer).",
  "b75-033":
    "Remove the **n-th node from the end** in one pass when possible.",
  "b75-034":
    "Reorder `L0 → L1 → … → Ln` into `L0 → Ln → L1 → Ln-1 → …` **in place**.",
  "b75-035":
    "If a cell is zero, **zero its entire row and column**—usually in-place with `O(1)` extra.",
  "b75-036":
    "Return matrix elements in **spiral order**.",
  "b75-037":
    "Rotate an `n×n` image **90° clockwise** in-place.",
  "b75-038":
    "Search for a word path on a grid moving to **adjacent** cells without reuse.",
  "b75-039":
    "Length of the **longest substring** without repeating characters (sliding window).",
  "b75-040":
    "Find the **longest palindromic substring** (expand around centers or DP).",
  "b75-041":
    "Smallest window in `s` covering **all characters** of `t` with needed counts.",
  "b75-042":
    "Check whether two strings are **anagrams** under interview constraints.",
  "b75-043":
    "Group strings that are **anagrams** of each other.",
  "b75-044":
    "Validate **balanced parentheses** with the usual bracket types.",
  "b75-045":
    "Palindrome check with **alphanumeric only**, ignoring case.",
  "b75-046":
    "Design **lossless** encode/decode for a list of strings with delimiters that appear in data.",
  "b75-047":
    "Compute **max depth** of a binary tree.",
  "b75-048":
    "Check whether two trees are **identical** in structure and values.",
  "b75-049":
    "Swap left/right children **everywhere** to invert the tree.",
  "b75-050":
    "Max sum of any **path** in a binary tree (path may start/end anywhere).",
  "b75-051":
    "Return **level-order** traversal of node values.",
  "b75-052":
    "Serialize a tree to a string and **deserialize** back to the same structure.",
  "b75-053":
    "Decide whether `subRoot` appears as an **identical subtree** rooted at some node of `root`.",
  "b75-054":
    "Build a tree from **preorder + inorder** (unique binary tree).",
  "b75-055":
    "Validate **BST property** on every subtree, not just root neighbors.",
  "b75-056":
    "Return the **k-th smallest** in a BST—usually `O(h)` extra or iterative Morris.",
  "b75-057":
    "**LCA** in a BST using ordering; in plain binary tree use parent pointers or backtracking.",
  "b75-058":
    "Level order but **zigzag** odd/even levels.",
  "b75-059":
    "Return **`k` most frequent** elements (heap or bucket by frequency).",
  "b75-060":
    "Streaming **median** of integers (two heaps).",
  "b75-061":
    "Closest **`k` points** to the origin (distance squared is enough).",
  "b75-062":
    "Count **connected islands** of `1`s in a grid (DFS/BFS/union-find).",
  "b75-063":
    "**Deep copy** an undirected graph with unique labels.",
  "b75-064":
    "Cells that can flow to **both** oceans in a grid (multi-source BFS/DFS).",
  "b75-065":
    "Can you finish all courses given **prerequisite edges**? (cycle detection / topo sort).",
  "b75-066":
    "Find an edge you can remove so the graph stays a **tree** (DSU on an unrooted graph).",
  "b75-067":
    "Recover **character order** from a dictionary of alien words (topo sort on graph of letters).",
  "b75-068":
    "Implement **insert / search / prefix** on a trie.",
  "b75-069":
    "Find many words from a dictionary on a **board** (backtracking + trie pruning).",
  "b75-070":
    "Minimum removals so intervals are **non-overlapping** (greedy by end time).",
  "b75-071":
    "Insert a new interval into a **sorted, non-overlapping** set and merge.",
  "b75-072":
    "Return the **power set** (all subsets) of distinct numbers.",
  "b75-073":
    "Return **all permutations** of distinct numbers.",
  "b75-074":
    "Implement **LRU cache** `get` / `put` in `O(1)` average (hash map + doubly linked list).",
  "b75-075":
    "Return a **valid course order** (topo order) or empty if impossible.",
};

const CATEGORY_COPY: Record<
  DsaCategory,
  { practice: string; before: string; solution: string }
> = {
  Arrays: {
    practice:
      "Anchor **two pointers**, **prefix/suffix products**, or **sliding window** intuition—state whether sorting is allowed and whether you need **O(1)** extra space.",
    before:
      "- Empty array, single element, all negatives, duplicates.\n- Integer overflow on sums/products.",
    solution:
      "Name the **array pattern** (two pointers from ends, expanding window, Kadane, binary search on answer) and justify **time/space** vs constraints.",
  },
  Binary: {
    practice:
      "Practice **bit masking**, XOR tricks, and **counting bits** without converting entire strings when forbidden.",
    before:
      "- Sign extension vs unsigned interpretation.\n- Shifts vs arithmetic for Python/JS big integers.",
    solution:
      "Walk through **bit manipulation** or **DP over bits**; verify against examples with small `n`.",
  },
  "Dynamic Programming": {
    practice:
      "Define **state** (index, remaining capacity, prev house robbed…) and the **transition**; watch **base cases** and iteration order.",
    before:
      "- Empty input, single element, impossible sums.\n- Space optimization from 2D to 1D when applicable.",
    solution:
      "Start from **recurrence**, then bottom-up; mention **time** (states × work) and **space** (table vs rolling array).",
  },
  "Linked List": {
    practice:
      "Draw **dummy head**, **fast/slow** pointers, and in-place reversals—confirm cycle handling and `O(1)` memory goals.",
    before:
      "- Single node, two nodes, empty list.\n- Off-by-one when removing n-th from end.",
    solution:
      "Specify **pointer rewiring** order to avoid losing nodes; recursive vs iterative tradeoffs.",
  },
  Matrix: {
    practice:
      "Treat the grid as **layers** (spiral), **in-place transforms** (rotate), or **backtracking** with visited marks.",
    before:
      "- `1×1`, single row/column.\n- Mutating input when problem requires in-place.",
    solution:
      "State traversal order and **time** (cells visited once) and **space** for recursion/stack.",
  },
  String: {
    practice:
      "Map problems to **sliding window**, **two pointers**, or **frequency tables**; know when **sorting** helps for anagram grouping.",
    before:
      "- Empty string, all same char, unicode vs ASCII assumptions.\n- Substring vs subsequence wording.",
    solution:
      "Clarify window invariants or palindrome expansion centers; analyze **amortized** work per character.",
  },
  Tree: {
    practice:
      "Choose **DFS** (pre/in/post), **BFS**, or **path DP** on trees; serialize with **preorder + null markers** or level order.",
    before:
      "- Skewed vs balanced shapes.\n- BST vs plain binary tree properties.",
    solution:
      "Give **recurrence** on subtrees for path/Diameter problems; iterative stack when asked.",
  },
  Heap: {
    practice:
      "Identify **top-k**, **streaming median**, or **multi-way merge**—usually **min/max heaps** or bucket by frequency.",
    before:
      "- `k` vs `n` relationship.\n- Tie-breaking not required unless stated.",
    solution:
      "Argue **heap size** bound and why sorting everything is overkill.",
  },
  Graph: {
    practice:
      "Know **BFS/DFS**, **topological sort**, **union-find**, and **coloring** for bipartite—represent adjacency cleanly.",
    before:
      "- Disconnected components.\n- Cycles and self-loops per problem statement.",
    solution:
      "State **V + E** traversal cost; for topo sort, mention **cycle detection**.",
  },
  Intervals: {
    practice:
      "Sort by **start or end** depending on greedy proof; merge or count with a **sweep** mindset.",
    before:
      "- Touching vs overlapping intervals.\n- Single interval edge cases.",
    solution:
      "Explain greedy ordering invariant; often **`O(n log n)`** sort dominates.",
  },
  Backtracking: {
    practice:
      "Template: **choose / explore / undo**; prune when partial assignments can’t extend.",
    before:
      "- Duplicates in input (sort + skip) vs distinct elements.\n- Output size explosion for permutations.",
    solution:
      "Bound **runtime** by branching factor and depth; mention **sorting** for duplicate handling.",
  },
  Trie: {
    practice:
      "Implement **26-way** or map-backed children; use trie to **prune** DFS on boards.",
    before:
      "- Empty dictionary.\n- Prefix vs full word termination flags.",
    solution:
      "Compare **trie + DFS** vs brute force; analyze **board size × dictionary** with pruning.",
  },
};

function buildEntry(p: DsaProblem): DsaStudyContent {
  const cat = p.category;
  const copy = CATEGORY_COPY[cat];
  const focus = FOCUS_BY_ID[p.id];
  const hintData = HINTS_BY_ID[p.id] || { pattern: "General", hint: "Analyze the constraints and identify the sub-problem." };

  const restatedBlock = focus
    ? ["### Restated goal", "", focus].join("\n")
    : [
        "### Restated goal",
        "",
        `Rehearse **${p.title}** as a **${p.difficulty}** ${cat} problem.`,
      ].join("\n");

  return {
    problemMarkdown: [
      `## ${p.title}`,
      "",
      `**Category:** ${cat} · **Difficulty:** ${p.difficulty} · **Pattern:** \`${hintData.pattern}\``,
      "",
      restatedBlock,
      "",
      "### What you are practicing",
      copy.practice,
      "",
      "### Before you code",
      copy.before,
      "",
      "_Use **Open on LeetCode** for the authoritative statement, examples, and constraints._",
    ].join("\n"),
    solutionMarkdown: [
      "### Implementation Hint",
      `**Pattern:** ${hintData.pattern}`,
      "",
      `> ${hintData.hint}`,
      "",
      "---",
      "### Study solution strategy",
      "",
      copy.solution,
      "",
      "After your attempt, compare with discussion, then capture **pattern name** and **pitfalls** in **Quick notes**.",
    ].join("\n"),
  };
}

// Map the data
const built = Object.fromEntries(
  BLIND_75.map((p) => [p.id, buildEntry(p)])
) as Record<string, DsaStudyContent>;

export const DSA_STUDY_BY_ID: Record<string, DsaStudyContent> = built;

export function getDsaStudy(problemId: string): DsaStudyContent {
  return DSA_STUDY_BY_ID[problemId] ?? {};
}

export function getDsaHint(problemId: string): { pattern: string; hint: string } {
  return (
    HINTS_BY_ID[problemId] ?? {
      pattern: "General",
      hint: "Analyze constraints, identify sub-problems, and choose the simplest valid approach first.",
    }
  );
}

export function getAllDsaPatterns(): string[] {
  const set = new Set<string>();
  for (const row of Object.values(HINTS_BY_ID)) {
    if (row.pattern.trim()) set.add(row.pattern.trim());
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}