export type Difficulty = "Easy" | "Medium" | "Hard";

export type DsaStatus =
  | "not_started"
  | "in_progress"
  | "solved"
  | "needs_review";

export type DsaCategory =
  | "Arrays"
  | "Binary"
  | "Dynamic Programming"
  | "Linked List"
  | "Matrix"
  | "String"
  | "Tree"
  | "Heap"
  | "Graph"
  | "Intervals"
  | "Backtracking"
  | "Trie";

export type DsaProblem = {
  id: string;
  title: string;
  category: DsaCategory;
  difficulty: Difficulty;
  leetcodeUrl: string;
};

/** In-app study copy (not scraped from LeetCode). Fields optional for incremental fill. */
export type DsaStudyContent = {
  problemMarkdown?: string;
  solutionMarkdown?: string;
};

export type SeniorSystemDesignTopic = {
  id: string;
  title: string;
  /** Short overview shown at the top of each topic card. */
  summary: string;
  tags?: string[];
  /** Markdown — core concepts, APIs, and what to rehearse. */
  whatToStudy: string;
  /** Markdown — latency, cost, consistency, ops tradeoffs. */
  tradeoffs: string;
  /** Markdown — how interviewers probe this area. */
  interviewAngles: string;
  /** Markdown — common mistakes and edge cases. */
  pitfalls: string;
};

export type SystemDesignPrompt = {
  id: string;
  title: string;
  /** Generic interview prep or banking-focused architecture drills. */
  track: "generic" | "banking";
  summary: string;
  /** Markdown checklist to drive deep-dive discussion in mocks. */
  deepDiveChecklist: string;
  /** Markdown scoring rubric to self-assess answer quality. */
  rubric: string;
};

export type ReadingListLink = {
  label: string;
  href: string;
  description?: string;
};

export const PREP_STORAGE_KEY = "devpivot-prep-v1";
export const PREP_STORAGE_VERSION = 3 as const;

/** Languages supported for saved code solutions on DSA cards. */
export type DsaSolutionLangId =
  | "python"
  | "java"
  | "cpp"
  | "javascript"
  | "typescript"
  | "go"
  | "rust"
  | "kotlin"
  | "csharp";

export type DsaProgressRow = {
  status: DsaStatus;
  /** @deprecated Migrated into `solutions.python` when loading older state. */
  notes?: string;
  /** Per-language solution source (persisted to JSON store). */
  solutions?: Partial<Record<DsaSolutionLangId, string>>;
};

export type IbChecklistKey =
  | "java-concurrency"
  | "sql-mastery"
  | "low-latency";

export type PrepPersistedState = {
  version: typeof PREP_STORAGE_VERSION;
  dsa: Record<string, DsaProgressRow>;
  /** Topic id -> read / reviewed */
  systemDesignRead: Record<string, boolean>;
  /** Prompt id -> practiced / completed */
  systemDesignPractice: Record<string, boolean>;
  ibChecklist: Record<string, Record<string, boolean>>;
};
