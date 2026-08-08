import { BLIND_75, PREP_TARGET_DATE, SENIOR_SYSTEM_DESIGN_TOPICS } from "@/lib/constants";
import { IB_CHECKLIST_DEFINITIONS } from "@/lib/ib-items";
import type { IbChecklistKey } from "@/lib/types";

/**
 * Inclusive start (local calendar), derived from "today" when in the target year.
 * Falls back to Jan 1 of target year if current year differs.
 */
function resolveStudyPlanStartDate(target: Date): Date {
  const now = new Date();
  if (now.getFullYear() === target.getFullYear() && now.getTime() <= target.getTime()) {
    return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0, 0);
  }
  return new Date(target.getFullYear(), 0, 1, 12, 0, 0, 0);
}

export const STUDY_PLAN_START_DATE = resolveStudyPlanStartDate(PREP_TARGET_DATE);

export const WEEKDAY_EVENING_MINUTES = 90;
export const WEEKEND_BLOCK_MINUTES = 240;

export type StudyTaskKind = "dsa" | "sd" | "ib";

export type StudyTask = {
  kind: StudyTaskKind;
  /** Stable ref: `b75-xxx`, `sd-xxx`, or `ib:section:itemId` */
  ref: string;
  title: string;
  href: string;
};

export type StudyPlanDay = {
  /** `YYYY-MM-DD` local */
  dateKey: string;
  /** Short weekday only (e.g. Tue) — week number lives in `weekIndex` / section headers. */
  label: string;
  /** 1-based week bucket aligned to `STUDY_PLAN_START_DATE` (7-day blocks). */
  weekIndex: number;
  isWeekend: boolean;
  timeBudgetMinutes: number;
  tasks: StudyTask[];
};

const IB_SECTION_SHORT: Record<IbChecklistKey, string> = {
  "java-concurrency": "Java concurrency",
  "sql-mastery": "SQL",
  "low-latency": "Low latency",
};

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function formatDateKey(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function enumerateLocalDaysInclusive(start: Date, end: Date): Date[] {
  const s = new Date(start);
  s.setHours(12, 0, 0, 0);
  const e = new Date(end);
  e.setHours(12, 0, 0, 0);
  const out: Date[] = [];
  for (let d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) {
    out.push(new Date(d));
  }
  return out;
}

function buildIbCatalog(): StudyTask[] {
  const out: StudyTask[] = [];
  for (const section of Object.keys(IB_CHECKLIST_DEFINITIONS) as IbChecklistKey[]) {
    const prefix = IB_SECTION_SHORT[section];
    for (const item of IB_CHECKLIST_DEFINITIONS[section]) {
      const ref = `ib:${section}:${item.id}`;
      out.push({
        kind: "ib",
        ref,
        title: `${prefix}: ${item.label}`,
        href: `/ib-fintech#ib-${section}-${item.id}`,
      });
    }
  }
  return out;
}

function getWeekIndex(planStart: Date, day: Date): number {
  const start = new Date(planStart);
  start.setHours(12, 0, 0, 0);
  const d = new Date(day);
  d.setHours(12, 0, 0, 0);

  const startDow = start.getDay(); // 0=Sun, 1=Mon
  if (startDow === 1) {
    const diffMs = d.getTime() - start.getTime();
    return Math.floor(Math.round(diffMs / 86400000) / 7) + 1;
  }

  const daysUntilNextMonday = (8 - startDow) % 7;
  const firstMonday = new Date(start);
  firstMonday.setDate(start.getDate() + daysUntilNextMonday);
  firstMonday.setHours(12, 0, 0, 0);

  if (d < firstMonday) return 1;

  const diffFromFirstMondayMs = d.getTime() - firstMonday.getTime();
  const daysFromFirstMonday = Math.round(diffFromFirstMondayMs / 86400000);
  return Math.floor(daysFromFirstMonday / 7) + 2;
}

function weekdayShortLabel(day: Date): string {
  return day.toLocaleDateString("en-US", { weekday: "short" });
}

/** Human-readable range for a week slice (e.g. Jan 2 – Jan 8). */
export function formatWeekRangeLabel(weekDays: StudyPlanDay[]): string {
  if (weekDays.length === 0) return "";
  const first = new Date(`${weekDays[0].dateKey}T12:00:00`);
  const last = new Date(`${weekDays[weekDays.length - 1].dateKey}T12:00:00`);
  const opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" };
  return `${first.toLocaleDateString("en-US", opts)} – ${last.toLocaleDateString("en-US", opts)}`;
}

/** Calendar line for a single `YYYY-MM-DD` (e.g. Jan 2, 2030). */
export function formatPlanCalendarDate(dateKey: string): string {
  const d = new Date(`${dateKey}T12:00:00`);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function isWeekendDay(d: Date): boolean {
  const w = d.getDay();
  return w === 0 || w === 6;
}

let cachedPlan: StudyPlanDay[] | null = null;

/** Deterministic schedule from `STUDY_PLAN_START_DATE` through `PREP_TARGET_DATE` (inclusive). */
export function getStudyPlanDays(): StudyPlanDay[] {
  if (cachedPlan) return cachedPlan;

  const days = enumerateLocalDaysInclusive(STUDY_PLAN_START_DATE, PREP_TARGET_DATE);
  const ibCatalog = buildIbCatalog();
  let dsaCursor = 0;
  let sdCursor = 0;
  let ibCursor = 0;

  const out: StudyPlanDay[] = [];

  for (const d of days) {
    const isWeekend = isWeekendDay(d);
    const tasks: StudyTask[] = [];

    const pushDsa = () => {
      const p = BLIND_75[dsaCursor % BLIND_75.length];
      dsaCursor += 1;
      tasks.push({
        kind: "dsa",
        ref: p.id,
        title: p.title,
        href: `/dsa#${p.id}`,
      });
    };

    const pushSd = () => {
      const t = SENIOR_SYSTEM_DESIGN_TOPICS[sdCursor % SENIOR_SYSTEM_DESIGN_TOPICS.length];
      sdCursor += 1;
      tasks.push({
        kind: "sd",
        ref: t.id,
        title: t.title,
        href: `/system-design#${t.id}`,
      });
    };

    const pushIb = () => {
      const ib = ibCatalog[ibCursor % ibCatalog.length];
      ibCursor += 1;
      tasks.push({ ...ib });
    };

    if (isWeekend) {
      pushDsa();
      pushDsa();
      pushDsa();
      pushSd();
      pushIb();
      out.push({
        dateKey: formatDateKey(d),
        label: weekdayShortLabel(d),
        weekIndex: getWeekIndex(STUDY_PLAN_START_DATE, d),
        isWeekend: true,
        timeBudgetMinutes: WEEKEND_BLOCK_MINUTES,
        tasks,
      });
    } else {
      pushDsa();
      pushSd();
      out.push({
        dateKey: formatDateKey(d),
        label: weekdayShortLabel(d),
        weekIndex: getWeekIndex(STUDY_PLAN_START_DATE, d),
        isWeekend: false,
        timeBudgetMinutes: WEEKDAY_EVENING_MINUTES,
        tasks,
      });
    }
  }

  cachedPlan = out;
  return out;
}

export function findPlanDayForDate(
  days: StudyPlanDay[],
  when: Date
): StudyPlanDay | undefined {
  const key = formatDateKey(when);
  return days.find((x) => x.dateKey === key);
}

export function groupPlanByWeek(
  days: StudyPlanDay[]
): { week: number; days: StudyPlanDay[] }[] {
  const map = new Map<number, StudyPlanDay[]>();
  for (const day of days) {
    const w = day.weekIndex;
    const list = map.get(w) ?? [];
    list.push(day);
    map.set(w, list);
  }
  return Array.from(map.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([week, d]) => ({ week, days: d }));
}
