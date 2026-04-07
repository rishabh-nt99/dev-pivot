import { BLIND_75, SENIOR_SYSTEM_DESIGN_TOPICS } from "@/lib/constants";
import { IB_CHECKLIST_DEFINITIONS } from "@/lib/ib-items";
import { SYSTEM_DESIGN_PROMPTS } from "@/lib/system-design-prompts";
import type { PrepPersistedState, DsaStatus } from "@/lib/types";

/** Weighted blend: DSA drives most of interview signal for SWE roles. */
const W_DSA = 0.45;
const W_SD = 0.35;
const W_IB = 0.2;
const W_SD_TOPICS = 0.6;
const W_SD_PRACTICE = 0.4;

function dsaPoints(status: DsaStatus): number {
  switch (status) {
    case "solved":
      return 1;
    case "needs_review":
      return 0.65;
    case "in_progress":
      return 0.35;
    default:
      return 0;
  }
}

export function dsaCompletionRatio(state: PrepPersistedState): number {
  let sum = 0;
  for (const p of BLIND_75) {
    const row = state.dsa[p.id];
    sum += dsaPoints(row?.status ?? "not_started");
  }
  return sum / BLIND_75.length;
}

export function systemDesignCompletionRatio(state: PrepPersistedState): number {
  const ids = SENIOR_SYSTEM_DESIGN_TOPICS.map((t) => t.id);
  if (ids.length === 0) return 0;
  let done = 0;
  for (const id of ids) {
    if (state.systemDesignRead[id]) done += 1;
  }
  return done / ids.length;
}

export function systemDesignPracticeRatio(state: PrepPersistedState): number {
  const ids = SYSTEM_DESIGN_PROMPTS.map((p) => p.id);
  if (ids.length === 0) return 0;
  let done = 0;
  for (const id of ids) {
    if (state.systemDesignPractice[id]) done += 1;
  }
  return done / ids.length;
}

export function systemDesignOverallRatio(state: PrepPersistedState): number {
  const topics = systemDesignCompletionRatio(state);
  const practice = systemDesignPracticeRatio(state);
  return topics * W_SD_TOPICS + practice * W_SD_PRACTICE;
}

export function ibCompletionRatio(state: PrepPersistedState): number {
  let total = 0;
  let done = 0;
  for (const section of Object.keys(IB_CHECKLIST_DEFINITIONS) as Array<
    keyof typeof IB_CHECKLIST_DEFINITIONS
  >) {
    for (const item of IB_CHECKLIST_DEFINITIONS[section]) {
      total += 1;
      if (state.ibChecklist[section][item.id]) done += 1;
    }
  }
  if (total === 0) return 0;
  return done / total;
}

export function readinessScorePercent(state: PrepPersistedState): number {
  const dsa = dsaCompletionRatio(state);
  const sd = systemDesignOverallRatio(state);
  const ib = ibCompletionRatio(state);
  const raw = dsa * W_DSA + sd * W_SD + ib * W_IB;
  return Math.round(raw * 100);
}

export function categoryBreakdown(state: PrepPersistedState) {
  return {
    dsa: Math.round(dsaCompletionRatio(state) * 100),
    systemDesign: Math.round(systemDesignOverallRatio(state) * 100),
    ibFintech: Math.round(ibCompletionRatio(state) * 100),
  };
}
