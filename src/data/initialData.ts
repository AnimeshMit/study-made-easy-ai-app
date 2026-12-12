import {
  AppNotification,
  AppSettings,
  AssignmentItem,
  AttendanceSubject,
  ChatMessage,
  MockTestItem,
  NoteDocument,
  PlannerEvent,
  PracticeQuestion,
  PracticeSetSummary,
  ResultSnapshot,
  StudentProfile,
  StudyGoal,
} from '../types';

export const IMAGES = {
  hero: 'https://lh3.googleusercontent.com/aida/ALJJyrD5yBwFKyKxB_SXR2zPUh9qc4sl2uub-xLvWzZDrbo6-Ugu3adlxpMpEgKipaWDenceETrNB0o7vPOpy1sre4N54lh8EW-hqMdPFvBJBdId1gq66lGO3ju35sYp8_MmIk-4CUgatwuFI2pbPwzU6__eWauVp2gA_U7LURU3NgMy4IT94i_jor7ZuTupU-_GtYwUddBfNei_pSQOCyNttX6pjWc3uugzZDFLChptMovGK7zzjC9Ni1qnVMe7rRsD2A',
  auth: 'https://lh3.googleusercontent.com/aida/ALJJyrBmVn1wn6hjVxwK5f19iZI183WXxDW9wfuiBEc6nNKphoE83yqdlS2_4DCjxRn242gai_NuEHGg_YiI4ZF38bmHa-Azgsl9OIM7rHoq728Q-GQywUyvSpUfALSkvff_Ftsqq8r_MxEbvZFaiRjMaTMAMBpCFt_LnP_kKfPIx8hVUI_pv0olh6s_rgu3PCyCqUc07XXnoCkbL28LFHc250Ar77h6Nj-d0aS6tTQgazeRgGZ1try6XSdSnzkdgQ',
  avatar: 'https://lh3.googleusercontent.com/aida/ALJJyrCfNNI6FMSwB4SeDIS8jmR5lcZ6AdzTHdGJZK6q99y1NDgUmZyHohwmMxySFmK64C7_DOW69nXe6pBosiBc18-VY39qny0WnwCf0ltBS-xtUQkLS_hhd4VPd1FQCZirg9LLTpV567QPc1RKBBC1RSHY3iDNbjG0IlE7v6Z7GSgQiK4DGALDjMjOYDSfkf5LZjE5LWGyidnSTWVq7apjx7lEPzhDcXBf-LBi9ctvrG-SRzxwk64hA3DDXw',
};

export const INITIAL_PROFILE: StudentProfile = {
  name: 'Aarav Sharma',
  email: 'aarav.sharma@university.edu',
  branch: 'Computer Science & Engineering',
  semester: 'Semester 5',
  rollNumber: '2024CS042',
  avatarUrl: IMAGES.avatar,
};

export const INITIAL_ATTENDANCE: AttendanceSubject[] = [
  { code: 'CS-301', name: 'Data Structures', attended: 22, total: 24, colorClass: 'bg-success' },
  { code: 'CS-302', name: 'Operating Systems', attended: 17, total: 20, colorClass: 'bg-light-primary dark:bg-dark-primary' },
  { code: 'CS-303', name: 'DBMS', attended: 17, total: 21, colorClass: 'bg-cyan-accent' },
  { code: 'CS-304', name: 'Computer Networks', attended: 15, total: 22, colorClass: 'bg-error' },
];

export const INITIAL_ASSIGNMENTS: AssignmentItem[] = [
  {
    id: 'asg-1',
    title: 'OS Process Scheduling Lab',
    description: 'Implement Round Robin & SJF in C++ with Gantt chart output.',
    subjectCode: 'CS-302 OS',
    subjectLabel: 'CS-302 · Operating Systems',
    priority: 'High Priority',
    dueLabel: 'Due Tomorrow',
    status: 'pending',
  },
  {
    id: 'asg-2',
    title: 'TCP Congestion Control Report',
    description: 'Compare Reno vs Cubic throughput graphs from Wireshark trace.',
    subjectCode: 'CS-304 Networks',
    subjectLabel: 'CS-304 · Computer Networks',
    priority: 'Medium',
    dueLabel: 'Dec 15',
    status: 'pending',
  },
  {
    id: 'asg-3',
    title: 'Graph Theory Problem Set #4',
    description: 'Complete 12 proofs on planar graphs and chromatic numbers.',
    subjectCode: 'CS-301 DSA',
    subjectLabel: 'MA-301 · Discrete Math',
    priority: 'Low',
    dueLabel: 'Dec 19',
    status: 'pending',
  },
  {
    id: 'asg-4',
    title: 'B+ Tree Indexing Implementation',
    description: 'Insertion and range-query unit tests passing (8/10).',
    subjectCode: 'CS-301 DSA',
    subjectLabel: 'CS-301 · Data Structures',
    priority: 'High Priority',
    dueLabel: 'Dec 14',
    status: 'in_progress',
  },
  {
    id: 'asg-5',
    title: 'SQL Normalization Case Study',
    description: 'Convert hospital schema to BCNF and write 6 analytical queries.',
    subjectCode: 'CS-303 DBMS',
    subjectLabel: 'CS-303 · DBMS',
    priority: 'Medium',
    dueLabel: 'Dec 17',
    status: 'in_progress',
  },
  {
    id: 'asg-6',
    title: 'ER Diagram & Schema Design',
    description: 'Graded 19/20 · Feedback: Clean cardinality constraints.',
    subjectCode: 'CS-303 DBMS',
    subjectLabel: 'CS-303 · DBMS',
    priority: 'Medium',
    dueLabel: 'Dec 10',
    status: 'completed',
  },
  {
    id: 'asg-7',
    title: 'Dijkstra & Bellman-Ford Lab',
    description: 'All 15 hidden test cases passed on portal.',
    subjectCode: 'CS-301 DSA',
    subjectLabel: 'CS-301 · Data Structures',
    priority: 'High Priority',
    dueLabel: 'Dec 08',
    status: 'completed',
  },
];

export const INITIAL_PLANNER_EVENTS: PlannerEvent[] = [
  { id: 'ev-1', day: 13, title: 'OS Kernel Lab Due · 11:59 PM', shortLabel: 'OS Lab', type: 'deadline' },
  { id: 'ev-2', day: 16, title: 'CS-301 Data Structures Mid-Term', shortLabel: 'DSA Exam', type: 'exam' },
  { id: 'ev-3', day: 18, title: 'CS-302 Operating Systems Viva', shortLabel: 'OS Viva', type: 'exam' },
  { id: 'ev-4', day: 25, title: 'Winter Break Starts (University Holiday)', shortLabel: 'Holiday', type: 'holiday' },
];

export const INITIAL_GOALS: StudyGoal[] = [
  { id: 'g-1', title: 'Finish 20 DSA MCQs', cadence: 'Daily', completed: true },
  { id: 'g-2', title: 'Revise 3 OS Scheduling chapters', cadence: 'Weekly', completed: false },
];

export const INITIAL_PRACTICE_QUESTIONS: PracticeQuestion[] = [
  {
    id: 'pq-1',
    prompt: "What is the worst-case time complexity of Dijkstra's shortest path algorithm when implemented using a binary min-heap on a graph with V vertices and E edges?",
    options: ['O(V²)', 'O((V + E) log V)', 'O(V · E)', 'O(E log E + V²)'],
    correctIndex: 1,
    hint: 'Each extract-min takes O(log V) across V vertices, and each edge relaxation updates the heap in O(log V).',
    explanation: 'With an adjacency list and binary heap, extract-min runs V times (O(V log V)) and decrease-key runs at most E times (O(E log V)), giving O((V + E) log V).',
    difficulty: 'Medium · Adaptive',
    topicTag: 'Graphs & Shortest Paths',
  },
  {
    id: 'pq-2',
    prompt: 'Which traversal of a Binary Search Tree yields its keys in strictly non-decreasing sorted order?',
    options: ['Preorder Traversal', 'Inorder Traversal', 'Postorder Traversal', 'Level-Order Traversal'],
    correctIndex: 1,
    hint: 'Visit the left subtree, then root, then right subtree.',
    explanation: 'Inorder traversal processes all smaller keys in the left subtree before the root and all larger keys in the right subtree after it.',
    difficulty: 'Easy · Adaptive',
    topicTag: 'Binary Search Trees',
  },
  {
    id: 'pq-3',
    prompt: "In Banker's Algorithm, a system is guaranteed to be in a safe state if:",
    options: [
      'Every process holds at least one resource',
      'There exists at least one safe execution sequence for all processes',
      'Available vector equals Allocation vector',
      'No process requests additional resources',
    ],
    correctIndex: 1,
    hint: 'Think about the definition of a safe state vs deadlock avoidance.',
    explanation: 'A safe state means the OS can allocate resources to each process in some order and still avoid deadlock.',
    difficulty: 'Medium · Adaptive',
    topicTag: 'Deadlock Avoidance',
  },
  {
    id: 'pq-4',
    prompt: 'Which B+ Tree property accelerates range queries compared to standard B-Trees?',
    options: [
      'All keys are stored at the root',
      'Leaf nodes are linked sequentially and store all data pointers',
      'Internal nodes store full record payloads',
      'Node fan-out is capped at 2',
    ],
    correctIndex: 1,
    hint: 'Think about how sequential scanning works once you find the start of a range.',
    explanation: 'B+ Trees store all record pointers in leaf nodes linked via sibling pointers, enabling fast sequential range scans.',
    difficulty: 'Medium · Adaptive',
    topicTag: 'Indexing & B+ Trees',
  },
  {
    id: 'pq-5',
    prompt: 'When does Bellman-Ford fail to produce shortest path distances for some reachable vertices?',
    options: [
      'When graph edges have zero weight',
      'When there is a negative-weight cycle reachable from the source',
      'When the graph is disconnected',
      'When the graph is a DAG',
    ],
    correctIndex: 1,
    hint: 'After V-1 relaxations, another relaxation still lowers distance.',
    explanation: 'A reachable negative-weight cycle allows infinite reduction of path cost, so no finite shortest path exists.',
    difficulty: 'Hard · Adaptive',
    topicTag: 'Graphs & Shortest Paths',
  },
];

export const INITIAL_PRACTICE_SETS: PracticeSetSummary[] = [
  {
    id: 'ps-1',
    title: 'Graphs & Dijkstra',
    subject: 'Data Structures & Algorithms (CS-301)',
    count: 5,
    accuracy: 85,
    questions: INITIAL_PRACTICE_QUESTIONS,
  },
  {
    id: 'ps-2',
    title: 'OS Deadlock Avoidance',
    subject: 'Operating Systems (CS-302)',
    count: 5,
    accuracy: 78,
    questions: [
      INITIAL_PRACTICE_QUESTIONS[2],
      {
        id: 'os-q2',
        prompt: 'Which condition is NOT one of the four Coffman conditions required for deadlock?',
        options: ['Mutual Exclusion', 'Hold and Wait', 'Preemptive Scheduling', 'Circular Wait'],
        correctIndex: 2,
        hint: 'Deadlock requires NO preemption, not preemptive scheduling.',
        explanation: 'The four Coffman conditions are Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait.',
        difficulty: 'Easy · Adaptive',
        topicTag: 'Deadlocks',
      },
      {
        id: 'os-q3',
        prompt: 'Which CPU scheduling algorithm minimizes average waiting time for a given set of processes arriving at t = 0?',
        options: ['First-Come First-Served', 'Shortest Job First (SJF)', 'Round Robin', 'Priority Aging'],
        correctIndex: 1,
        hint: 'Executing the shortest burst times first reduces waiting time for all subsequent jobs.',
        explanation: 'SJF is provably optimal in minimizing average waiting time when all processes are available simultaneously.',
        difficulty: 'Medium · Adaptive',
        topicTag: 'CPU Scheduling',
      },
      INITIAL_PRACTICE_QUESTIONS[0],
      INITIAL_PRACTICE_QUESTIONS[4],
    ],
  },
];

export const INITIAL_MOCK_TESTS: MockTestItem[] = [
  {
    id: 'mock-1',
    code: 'CS-301 · DSA',
    title: 'Mid-Term Full Mock #04',
    difficulty: 'Medium',
    questionCount: 15,
    durationMinutes: 45,
    pattern: 'MAKAUT Pattern',
    questions: [
      ...INITIAL_PRACTICE_QUESTIONS,
      {
        id: 'm1-6',
        prompt: 'What is the worst-case time complexity of Quicksort without randomized pivot selection?',
        options: ['O(n log n)', 'O(n)', 'O(n²)', 'O(log n)'],
        correctIndex: 2,
        hint: 'Think about already sorted arrays with first-element pivot.',
        explanation: 'Unbalanced partitions of size n-1 and 0 at each step yield O(n²) comparisons.',
        difficulty: 'Easy',
        topicTag: 'Sorting',
      },
      {
        id: 'm1-7',
        prompt: 'Which data structure is used internally to detect cycles in an undirected graph via Union-Find?',
        options: ['Disjoint Set Union (DSU)', 'Trie', 'Segment Tree', 'Skip List'],
        correctIndex: 0,
        hint: 'Union by rank and path compression.',
        explanation: 'DSU checks whether two endpoints of an edge already belong to the same connected component.',
        difficulty: 'Medium',
        topicTag: 'Graphs',
      },
      {
        id: 'm1-8',
        prompt: 'In an AVL tree, the balance factor of any node must lie in:',
        options: ['{-2, -1, 0, 1, 2}', '{-1, 0, 1}', '{0, 1}', '{-1, 1}'],
        correctIndex: 1,
        hint: 'Height difference between left and right subtrees is at most 1.',
        explanation: 'AVL trees maintain |height(left) - height(right)| <= 1 at every node.',
        difficulty: 'Easy',
        topicTag: 'Balanced Trees',
      },
      {
        id: 'm1-9',
        prompt: 'What is the minimum number of stacks needed to implement a FIFO queue?',
        options: ['1', '2', '3', '4'],
        correctIndex: 1,
        hint: 'One stack for enqueue, one for dequeue.',
        explanation: 'Using two stacks (input and output) achieves amortized O(1) enqueue and dequeue.',
        difficulty: 'Easy',
        topicTag: 'Stacks & Queues',
      },
      {
        id: 'm1-10',
        prompt: 'Dynamic programming is applicable when a problem exhibits:',
        options: [
          'Greedy choice and disjoint subproblems',
          'Optimal substructure and overlapping subproblems',
          'NP-completeness and backtracking',
          'Divide and conquer without memoization',
        ],
        correctIndex: 1,
        hint: 'Two classic properties taught before Knapsack.',
        explanation: 'DP caches repeated subproblem solutions (overlapping subproblems) built from optimal sub-solutions.',
        difficulty: 'Medium',
        topicTag: 'Dynamic Programming',
      },
      {
        id: 'm1-11',
        prompt: 'What is the time complexity of building a binary heap from an unsorted array of n elements using bottom-up heapify?',
        options: ['O(n log n)', 'O(n)', 'O(log n)', 'O(n²)'],
        correctIndex: 1,
        hint: 'Most nodes are near the bottom and sift down very few levels.',
        explanation: 'Bottom-up Floyd heap construction runs in linear O(n) time.',
        difficulty: 'Hard',
        topicTag: 'Heaps',
      },
      {
        id: 'm1-12',
        prompt: 'Which algorithm finds a Minimum Spanning Tree by always adding the lightest edge crossing a cut without forming a cycle?',
        options: ['Floyd-Warshall', 'Kruskal’s Algorithm', 'Topological Sort', 'Rabin-Karp'],
        correctIndex: 1,
        hint: 'Sorts edges by weight and uses DSU.',
        explanation: 'Kruskal’s Algorithm greedily selects minimum-weight edges that connect distinct components.',
        difficulty: 'Medium',
        topicTag: 'MST',
      },
      {
        id: 'm1-13',
        prompt: 'In open-addressing hash tables, primary clustering is most severe with:',
        options: ['Double Hashing', 'Linear Probing', 'Quadratic Probing', 'Separate Chaining'],
        correctIndex: 1,
        hint: 'Probing adjacent slots h(k) + i causes long contiguous runs.',
        explanation: 'Linear probing forms long occupied blocks, increasing probe length.',
        difficulty: 'Medium',
        topicTag: 'Hashing',
      },
      {
        id: 'm1-14',
        prompt: 'Topological sorting is possible if and only if the graph is:',
        options: ['Undirected and connected', 'A Directed Acyclic Graph (DAG)', 'Bipartite', 'Eulerian'],
        correctIndex: 1,
        hint: 'Cycles create circular dependencies.',
        explanation: 'Only DAGs permit a linear ordering where u appears before v for every directed edge u -> v.',
        difficulty: 'Easy',
        topicTag: 'Graphs',
      },
      {
        id: 'm1-15',
        prompt: 'The Master Theorem gives T(n) = 2T(n/2) + n the tight asymptotic bound:',
        options: ['Θ(n)', 'Θ(n log n)', 'Θ(n²)', 'Θ(log n)'],
        correctIndex: 1,
        hint: 'Compare n^(log_b a) = n^1 with f(n) = n (Case 2).',
        explanation: 'Since f(n) = Θ(n^(log_2 2)), Case 2 of the Master Theorem yields Θ(n log n).',
        difficulty: 'Medium',
        topicTag: 'Recurrences',
      },
    ],
  },
  {
    id: 'mock-2',
    code: 'CS-302 · OS',
    title: 'Concurrency & Deadlocks',
    difficulty: 'Hard',
    questionCount: 10,
    durationMinutes: 30,
    pattern: 'GATE Pattern',
    questions: [
      INITIAL_PRACTICE_QUESTIONS[2],
      {
        id: 'm2-2',
        prompt: 'Belady’s Anomaly can occur in which page replacement policy?',
        options: ['LRU', 'Optimal', 'FIFO', 'LFU'],
        correctIndex: 2,
        hint: 'Stack algorithms do not suffer from Belady’s anomaly.',
        explanation: 'FIFO is not a stack algorithm, so increasing page frames can paradoxically increase page faults.',
        difficulty: 'Medium',
        topicTag: 'Virtual Memory',
      },
      {
        id: 'm2-3',
        prompt: 'If a counting semaphore is initialized to 7, and 10 wait() and 4 signal() operations complete, what is its final value?',
        options: ['1', '3', '13', '-1'],
        correctIndex: 0,
        hint: '7 - 10 + 4 = ?',
        explanation: 'Each wait decrements by 1 and each signal increments by 1: 7 - 10 + 4 = 1.',
        difficulty: 'Easy',
        topicTag: 'Synchronization',
      },
      {
        id: 'm2-4',
        prompt: 'Thrashing occurs when a process spends more time:',
        options: [
          'Executing system calls than user code',
          'Paging in and out than executing instructions',
          'Waiting for disk DMA interrupts',
          'Acquiring spinlocks',
        ],
        correctIndex: 1,
        hint: 'Occurs when working set exceeds allocated frames.',
        explanation: 'High page-fault rates starve CPU utilization during thrashing.',
        difficulty: 'Easy',
        topicTag: 'Virtual Memory',
      },
      {
        id: 'm2-5',
        prompt: 'A TLB hit ratio is 90%, TLB lookup takes 10 ns, and memory access takes 100 ns. What is the Effective Access Time (EAT)?',
        options: ['110 ns', '120 ns', '190 ns', '210 ns'],
        correctIndex: 1,
        hint: '0.9*(10+100) + 0.1*(10+100+100)',
        explanation: 'EAT = 0.9*(110) + 0.1*(210) = 99 + 21 = 120 ns.',
        difficulty: 'Hard',
        topicTag: 'Paging',
      },
      ...INITIAL_PRACTICE_QUESTIONS.slice(0, 5),
    ],
  },
  {
    id: 'mock-3',
    code: 'BS-M101 · Math',
    title: 'Mathematics-I Mock #03',
    difficulty: 'Completed',
    questionCount: 50,
    durationMinutes: 60,
    pattern: 'MAKAUT Pattern',
    score: 86,
    timeTaken: '48m 12s',
    completedDate: 'Dec 10, 2026',
    questions: INITIAL_PRACTICE_QUESTIONS,
  },
];

export const INITIAL_NOTES: NoteDocument[] = [
  {
    id: 'note-1',
    title: 'DBMS Unit 4 — Transactions & Concurrency',
    subtitle: 'Uploaded PDF · 24 pages · Processed by AI',
    subject: 'CS-303 · DBMS',
    readTimeMinutes: 8,
    executiveSummary:
      'A database transaction is a logical unit of work that must preserve ACID properties (Atomicity, Consistency, Isolation, Durability) even under concurrent execution and system crashes. Conflict serializability is verified via precedence graphs—if the graph is acyclic, the schedule is conflict-serializable.',
    summaryHighlights: [
      'ACID properties ensure reliable commit/rollback semantics across concurrent users.',
      'Conflict serializability checks conflicting Read/Write pairs on identical data items.',
      'Strict 2PL holds exclusive locks until commit, eliminating cascading aborts.',
      'Write-Ahead Logging (WAL) guarantees recovery durability before dirty pages flush.',
    ],
    keyPoints: [
      {
        tag: 'Locking',
        heading: 'Two-Phase Locking (2PL)',
        detail: 'Two-Phase Locking guarantees conflict serializability, while Strict 2PL prevents cascading aborts by holding exclusive locks until commit.',
      },
      {
        tag: 'Recovery',
        heading: 'Write-Ahead Logging (WAL)',
        detail: 'Write-Ahead Logging requires log records to flush to stable storage before corresponding dirty data pages are written to disk.',
      },
      {
        tag: 'Ordering',
        heading: 'Timestamp Ordering Protocol',
        detail: 'Timestamp ordering avoids deadlocks altogether by aborting transactions that violate chronological read/write timestamps.',
      },
      {
        tag: 'Isolation',
        heading: 'SQL Isolation Levels',
        detail: 'Read Uncommitted, Read Committed, Repeatable Read, and Serializable trade concurrency throughput against dirty/non-repeatable/phantom reads.',
      },
    ],
    formulas: [
      {
        name: 'Thomas Write Rule',
        expression: 'If TS(Ti) < W-TS(Q), ignore Write(Q)',
        notes: 'Allows view-serializable schedules that are not conflict-serializable by discarding obsolete writes.',
      },
      {
        name: 'Serializability Check',
        expression: 'Precedence Graph G(V, E) has 0 cycles',
        notes: 'Any topological ordering of an acyclic precedence graph gives an equivalent serial schedule.',
      },
      {
        name: 'Read Timestamp Condition',
        expression: 'If TS(Ti) < W-TS(Q) ⇒ Abort Ti',
        notes: 'Prevents a younger transaction overwrite from hiding older required values.',
      },
      {
        name: '2PL Lock Point',
        expression: 'Growing Phase (Acquire) → Lock Point → Shrinking Phase (Release)',
        notes: 'No new locks may be acquired once the first lock is released.',
      },
    ],
    flashcards: [
      {
        front: 'What problem does Strict 2PL prevent that basic 2PL does not?',
        back: 'Cascading aborts (by holding all exclusive locks until the transaction commits or aborts).',
        tag: 'Concurrency',
      },
      {
        front: 'What does a cycle in a Precedence Graph indicate?',
        back: 'The concurrent schedule is NOT conflict-serializable.',
        tag: 'Serializability',
      },
      {
        front: 'What anomaly is still possible under Repeatable Read in standard SQL?',
        back: 'Phantom reads (new rows inserted matching a WHERE predicate).',
        tag: 'SQL Isolation',
      },
      {
        front: 'What must happen first under Write-Ahead Logging (WAL)?',
        back: 'Log records for an update must be flushed to stable storage before the modified buffer page is written to disk.',
        tag: 'Recovery',
      },
    ],
    quiz: [
      {
        prompt: 'Which isolation level completely prevents phantom reads in SQL?',
        options: ['Read Committed', 'Serializable', 'Read Uncommitted', 'Repeatable Read'],
        correctIndex: 1,
        explanation: 'Serializable executes transactions as if serially, blocking dirty reads, non-repeatable reads, and phantom reads.',
      },
      {
        prompt: 'Which protocol guarantees deadlock freedom using transaction timestamps?',
        options: ['Basic 2PL', 'Timestamp Ordering', 'Strict 2PL', 'Shared-Exclusive Locking'],
        correctIndex: 1,
        explanation: 'Timestamp ordering aborts and restarts conflicting older/younger transactions instead of waiting, preventing cyclic waits.',
      },
    ],
  },
  {
    id: 'note-2',
    title: 'Physics — Wave Optics Formulas',
    subtitle: '12 Extracted Equations · BS-PH101',
    subject: 'BS-PH101 · Physics',
    readTimeMinutes: 6,
    executiveSummary:
      'Wave optics studies interference, diffraction, and polarization where light behaves as a coherent electromagnetic wave. Fringe visibility and resolving power depend directly on wavelength, slit separation, and aperture width.',
    summaryHighlights: [
      'Constructive interference requires path difference Δx = nλ.',
      'Single-slit Fraunhofer minima follow a sin θ = nλ.',
      'Brewster angle polarization occurs when reflected and refracted rays are orthogonal.',
    ],
    keyPoints: [
      {
        tag: 'Interference',
        heading: 'Coherent Superposition',
        detail: 'Two waves must share constant phase difference and identical frequency to produce stable interference fringes.',
      },
      {
        tag: 'Diffraction',
        heading: 'Rayleigh Criterion',
        detail: 'Two point sources are just resolved when the central maximum of one falls on the first minimum of the other.',
      },
    ],
    formulas: [
      {
        name: 'Young’s Fringe Width',
        expression: 'β = λD / d',
        notes: 'Fringe spacing scales linearly with screen distance D and wavelength λ.',
      },
      {
        name: 'Resultant Intensity',
        expression: 'I = I₁ + I₂ + 2√(I₁I₂) cos(φ)',
        notes: 'Maximum intensity occurs when cos(φ) = +1.',
      },
    ],
    flashcards: [
      {
        front: 'Condition for destructive interference in terms of path difference?',
        back: 'Δx = (2n + 1)λ / 2 for integer n ≥ 0.',
        tag: 'Wave Optics',
      },
      {
        front: 'What happens to fringe width β if slit separation d is doubled?',
        back: 'Fringe width β halves because β is inversely proportional to d.',
        tag: 'YDSE',
      },
    ],
    quiz: [
      {
        prompt: 'In Young’s double-slit experiment, if the apparatus is immersed in water (n = 1.33), fringe width β:',
        options: ['Increases by 1.33×', 'Decreases by factor 1.33', 'Remains unchanged', 'Becomes zero'],
        correctIndex: 1,
        explanation: 'Wavelength in water becomes λ/n, so β decreases by the refractive index factor.',
      },
    ],
  },
];

export const INITIAL_RESULT: ResultSnapshot = {
  testTitle: 'MAKAUT Full Mock #04',
  completedDate: 'Dec 12, 2026',
  score: 86,
  maxScore: 100,
  correct: 43,
  wrong: 7,
  timeTaken: '48m 12s',
  difficultyAccuracy: { easy: 95, medium: 85, hard: 70 },
  subjectScores: [
    { label: 'Mathematics-I (BS-M101)', percentage: 92, barColor: 'bg-success' },
    { label: 'Physics (BS-PH101)', percentage: 84, barColor: 'bg-light-primary dark:bg-dark-primary' },
    { label: 'Basic Electrical (ES-EE101)', percentage: 72, barColor: 'bg-warning' },
    { label: 'English Comm. (AEC-101)', percentage: 96, barColor: 'bg-success' },
  ],
  aiReport:
    'Your speed in BS-M101 Eigenvalues and AEC-101 Comprehension saved 14 minutes, allowing extra verification on Physics Wave Optics. Most errors occurred in multi-step AC Transformer phasor calculations under ES-EE101.',
  revisionPlan:
    'Day 1: Revisit Transformer Equivalent Circuit (ES-EE101) · Day 2: Solve 15 GATE-level Numericals · Day 3: Retake 30-min Mini Mock.',
  strongTopics: ['Eigenvalues (BS-M101)', 'Technical Writing (AEC-101)'],
  weakTopics: ['AC Phasors (ES-EE101)', 'Diffraction Gratings (BS-PH101)'],
};

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    role: 'user',
    content: "Explain Banker's Algorithm for deadlock avoidance and show a quick C++ safety check snippet.",
    timestamp: '10:12 AM',
  },
  {
    id: 'msg-2',
    role: 'assistant',
    content: `**Banker's Algorithm** checks whether granting a resource request leaves the system in a *safe state*—meaning there is at least one execution sequence where every process can finish.

\`\`\`cpp
bool canFinish(vector<int>& need, vector<int>& work) {
  for (int j = 0; j < need.size(); ++j)
    if (need[j] > work[j]) return false;
  return true;
}
\`\`\`

If all processes can be satisfied sequentially by updating \`work += allocation[i]\`, the request is safe to grant.`,
    timestamp: '10:12 AM',
  },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'n-1',
    text: 'CS-304 Computer Networks dropped to 68.2%. Attend next 5 classes.',
    tone: 'error',
    targetPage: 'progress',
  },
  {
    id: 'n-2',
    text: 'OS Kernel Lab due tomorrow at 11:59 PM.',
    tone: 'warning',
    targetPage: 'assignments',
  },
  {
    id: 'n-3',
    text: 'AI generated 12 flashcards from DBMS Unit 4.',
    tone: 'info',
    targetPage: 'notes',
  },
];

export const INITIAL_SETTINGS: AppSettings = {
  lowAttendanceAlerts: true,
  assignmentReminders: true,
  weeklyDigest: false,
  googleConnected: true,
  githubConnected: false,
  excludePdfsFromTraining: true,
};
