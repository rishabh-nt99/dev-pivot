import type { IbChecklistKey } from "@/lib/types";

export type IbChecklistItem = { id: string; label: string };

export const IB_CHECKLIST_DEFINITIONS: Record<IbChecklistKey, IbChecklistItem[]> = {
  "java-concurrency": [
    { id: "threads-basics", label: "Threads, Runnable, Callable, and ExecutorService" },
    { id: "executor", label: "Thread pools: fixed, cached, scheduled, work-stealing" },
    { id: "synchronization", label: "synchronized, ReentrantLock, ReadWriteLock, StampedLock" },
    { id: "jmm", label: "Java Memory Model: happens-before, visibility, volatile" },
    { id: "concurrent-collections", label: "ConcurrentHashMap, BlockingQueue, atomics" },
    { id: "fork-join", label: "CompletableFuture and structured concurrency patterns" },
  ],
  "sql-mastery": [
    { id: "windows", label: "Window functions: ROW_NUMBER, RANK, DENSE_RANK, LAG/LEAD" },
    { id: "ctes", label: "CTEs and recursive queries for hierarchies" },
    { id: "joins", label: "Join algorithms, semi/anti joins, and cardinality traps" },
    { id: "indexing", label: "B-tree vs hash, covering indexes, and EXPLAIN plans" },
    { id: "perf", label: "Query tuning: batching, pagination, and avoiding N+1" },
    { id: "transactions", label: "Isolation levels, deadlocks, and MVCC intuition" },
  ],
  "low-latency": [
    { id: "gc", label: "GC ergonomics: pause targets, generations, and collectors" },
    { id: "lock-free", label: "Lock-free vs wait-free structures and ABA problem" },
    { id: "false-sharing", label: "False sharing, cache lines, and memory barriers" },
    { id: "queues", label: "Disruptor-style bounded queues and backpressure" },
    { id: "profiling", label: "CPU vs allocation profiling and flame graphs" },
  ],
};
