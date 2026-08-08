import { BLIND_75, SENIOR_SYSTEM_DESIGN_TOPICS } from "@/lib/constants";
import { DSA_SOLUTION_LANG_IDS } from "@/lib/dsa-solution-languages";
import { IB_CHECKLIST_DEFINITIONS } from "@/lib/ib-items";
import { SYSTEM_DESIGN_PROMPTS } from "@/lib/system-design-prompts";
import type {
  DsaProgressRow,
  DsaSolutionLangId,
  IbChecklistKey,
  PrepPersistedState,
  DsaStatus,
} from "@/lib/types";
import { PREP_STORAGE_VERSION } from "@/lib/types";

if (BLIND_75.length < 75) {
  throw new Error(`DSA list must contain at least 75 problems, got ${BLIND_75.length}`);
}

function emptyDsaRow(): DsaProgressRow {
  return {
    status: "not_started" satisfies DsaStatus,
    solutions: {},
  };
}

function normalizeDsaRow(
  incoming: unknown,
  fallback: DsaProgressRow
): DsaProgressRow {
  if (!incoming || typeof incoming !== "object") return { ...fallback };
  const row = incoming as Partial<DsaProgressRow>;
  const status = (row.status ?? fallback.status) as DsaStatus;
  const solutions: Partial<Record<DsaSolutionLangId, string>> = {
    ...(fallback.solutions ?? {}),
  };
  if (row.solutions && typeof row.solutions === "object") {
    for (const id of DSA_SOLUTION_LANG_IDS) {
      const v = row.solutions[id];
      if (typeof v === "string") solutions[id] = v;
    }
  }
  const legacyNotes = typeof row.notes === "string" ? row.notes : "";
  if (legacyNotes.trim() && !solutions.python) {
    solutions.python = legacyNotes;
  }
  return { status, solutions };
}

export function createDefaultPrepState(): PrepPersistedState {
  const dsa: PrepPersistedState["dsa"] = {};
  for (const p of BLIND_75) {
    dsa[p.id] = emptyDsaRow();
  }

  const systemDesignRead: PrepPersistedState["systemDesignRead"] = {};
  for (const t of SENIOR_SYSTEM_DESIGN_TOPICS) {
    systemDesignRead[t.id] = false;
  }
  const systemDesignPractice: PrepPersistedState["systemDesignPractice"] = {};
  for (const p of SYSTEM_DESIGN_PROMPTS) {
    systemDesignPractice[p.id] = false;
  }

  const ibChecklist: PrepPersistedState["ibChecklist"] = {
    "java-concurrency": {},
    "sql-mastery": {},
    "low-latency": {},
  };
  (Object.keys(IB_CHECKLIST_DEFINITIONS) as IbChecklistKey[]).forEach((key) => {
    for (const row of IB_CHECKLIST_DEFINITIONS[key]) {
      ibChecklist[key][row.id] = false;
    }
  });

  return {
    version: PREP_STORAGE_VERSION,
    dsa,
    systemDesignRead,
    systemDesignPractice,
    ibChecklist,
  };
}

/** Merge persisted JSON with defaults so new problems/topics get sane defaults. */
export function mergePrepState(partial: unknown): PrepPersistedState {
  const base = createDefaultPrepState();
  if (!partial || typeof partial !== "object") return base;

  const p = partial as Partial<PrepPersistedState>;

  if (p.version !== PREP_STORAGE_VERSION) {
    // Future: run migrations; for now reset version field after merge.
  }

  const merged: PrepPersistedState = {
    version: PREP_STORAGE_VERSION,
    dsa: { ...base.dsa },
    systemDesignRead: { ...base.systemDesignRead },
    systemDesignPractice: { ...base.systemDesignPractice },
    ibChecklist: {
      "java-concurrency": { ...base.ibChecklist["java-concurrency"] },
      "sql-mastery": { ...base.ibChecklist["sql-mastery"] },
      "low-latency": { ...base.ibChecklist["low-latency"] },
    },
  };

  if (p.dsa) {
    for (const id of Object.keys(base.dsa)) {
      const row = p.dsa[id];
      merged.dsa[id] = normalizeDsaRow(row, base.dsa[id]);
    }
  }

  if (p.systemDesignRead) {
    for (const id of Object.keys(base.systemDesignRead)) {
      merged.systemDesignRead[id] = Boolean(p.systemDesignRead[id]);
    }
  }
  if (p.systemDesignPractice) {
    for (const id of Object.keys(base.systemDesignPractice)) {
      merged.systemDesignPractice[id] = Boolean(p.systemDesignPractice[id]);
    }
  }

  if (p.ibChecklist) {
    for (const key of Object.keys(base.ibChecklist) as IbChecklistKey[]) {
      const incoming = p.ibChecklist[key];
      if (!incoming || typeof incoming !== "object") continue;
      for (const itemId of Object.keys(base.ibChecklist[key])) {
        merged.ibChecklist[key][itemId] = Boolean(incoming[itemId]);
      }
    }
  }

  return merged;
}
