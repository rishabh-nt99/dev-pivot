"use client";

import * as React from "react";
import Link from "next/link";
import {
  PREP_TARGET_DATE,
  SENIOR_SYSTEM_DESIGN_TOPICS,
} from "@/lib/constants";
import {
  formatDateKey,
  formatWeekRangeLabel,
  getStudyPlanDays,
  groupPlanByWeek,
  STUDY_PLAN_START_DATE,
  WEEKDAY_EVENING_MINUTES,
  WEEKEND_BLOCK_MINUTES,
  type StudyPlanDay,
  type StudyTask,
} from "@/lib/study-plan";
import type { IbChecklistKey } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Eyebrow, PageHeading, SectionHeading } from "@/components/devpivot/page-typography";
import { usePrepStore } from "@/hooks/use-prep-store";
import { cn } from "@/lib/utils";

function taskKindLabel(kind: StudyTask["kind"]): string {
  if (kind === "dsa") return "DSA";
  if (kind === "sd") return "System design";
  return "IB / Fintech";
}

function parseIbRef(ref: string): { section: IbChecklistKey; itemId: string } | null {
  const m = /^ib:(java-concurrency|sql-mastery|low-latency):(.+)$/.exec(ref);
  if (!m) return null;
  return { section: m[1] as IbChecklistKey, itemId: m[2] };
}

function DayBlock({ day }: { day: StudyPlanDay }) {
  const dsa = usePrepStore((s) => s.dsa);
  const sdRead = usePrepStore((s) => s.systemDesignRead);
  const ibChecklist = usePrepStore((s) => s.ibChecklist);
  const setDsaStatus = usePrepStore((s) => s.setDsaStatus);
  const setSdRead = usePrepStore((s) => s.setSdRead);
  const setIbItem = usePrepStore((s) => s.setIbItem);

  const isDayComplete = React.useMemo(() => {
    if (day.tasks.length === 0) return false;
    return day.tasks.every((task) => {
      if (task.kind === "dsa") return (dsa[task.ref]?.status ?? "not_started") === "solved";
      if (task.kind === "sd") return sdRead[task.ref] === true;
      const parsed = parseIbRef(task.ref);
      if (!parsed) return false;
      return ibChecklist[parsed.section]?.[parsed.itemId] === true;
    });
  }, [day.tasks, dsa, sdRead, ibChecklist]);

  const toggleDay = React.useCallback(
    (nextChecked: boolean) => {
      for (const task of day.tasks) {
        if (task.kind === "dsa") {
          setDsaStatus(task.ref, nextChecked ? "solved" : "not_started");
          continue;
        }
        if (task.kind === "sd") {
          setSdRead(task.ref, nextChecked);
          continue;
        }
        const parsed = parseIbRef(task.ref);
        if (parsed) setIbItem(parsed.section, parsed.itemId, nextChecked);
      }
    },
    [day.tasks, setDsaStatus, setIbItem, setSdRead]
  );

  return (
    <div className="relative overflow-hidden rounded-xl border border-border/70 bg-card p-4 text-card-foreground shadow-sm before:absolute before:inset-x-0 before:top-0 before:h-0.5 before:bg-brand/30">
      <div
        className={cn(
          "flex flex-wrap items-baseline justify-between gap-2 rounded-md border px-2.5 py-1.5",
          day.isWeekend
            ? "border-border/70 bg-muted/25"
            : "border-brand/25 bg-brand/5"
        )}
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              className="inline-block size-1.5 shrink-0 rounded-full bg-brand"
              aria-hidden
            />
            <div className="font-heading text-base font-semibold text-brand">
              {day.label}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <time dateTime={day.dateKey}>{day.dateKey}</time>
          <Badge variant={day.isWeekend ? "secondary" : "outline"} className="font-normal">
            {day.isWeekend ? "Weekend" : "Weekday"}
          </Badge>
          <span>~{day.timeBudgetMinutes} min</span>
        </div>
      </div>
      <div
        className={cn(
          "mt-2 flex items-center justify-between rounded-md border px-2.5 py-1.5 text-xs",
          isDayComplete
            ? "border-brand/40 bg-brand/10 text-brand"
            : "border-border/70 bg-muted/35 text-muted-foreground"
        )}
      >
        <span className="font-medium">
          {isDayComplete ? "Day marked complete" : "Mark entire day complete"}
        </span>
        <label className="inline-flex cursor-pointer items-center gap-2">
          <span className="sr-only">Toggle day completion</span>
          <Checkbox
            checked={isDayComplete}
            onCheckedChange={(c) => toggleDay(c === true)}
            className="size-5"
          />
        </label>
      </div>
      <ul className="mt-3 grid gap-2">
        {day.tasks.map((t) => (
          <li key={`${day.dateKey}-${t.ref}`}>
            <Link
              href={t.href}
              className="group flex flex-wrap items-start gap-2 rounded-md border border-transparent py-1 text-sm transition-colors duration-75 hover:border-border hover:bg-muted/40"
            >
              <Badge variant="outline" className="shrink-0 font-normal">
                {taskKindLabel(t.kind)}
              </Badge>
              <span className="min-w-0 flex-1 font-medium leading-snug text-foreground group-hover:underline">
                {t.title}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function StudyPlanPage() {
  const days = React.useMemo(() => getStudyPlanDays(), []);
  const weeks = React.useMemo(() => groupPlanByWeek(days), [days]);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8">
      <PageHeading
        eyebrow={<Eyebrow>Focus track</Eyebrow>}
        title="Study plan"
        description={
          <>
            Day-by-day tasks from{" "}
            <span className="font-medium text-foreground">
              {formatDateKey(STUDY_PLAN_START_DATE)}
            </span>{" "}
            through your target{" "}
            <span className="font-medium text-foreground">
              {formatDateKey(PREP_TARGET_DATE)}
            </span>
            . Weekdays emphasize one DSA problem plus a system design topic; weekends add depth
            (three DSA, one SD, one IB checklist item). The core DSA set (including Stock II and
            Stock III) cycles after the first pass for review weeks.
          </>
        }
      />

      <Card className="border-border/80">
        <CardHeader>
          <Eyebrow className="mb-2">Schedule</Eyebrow>
          <CardTitle className="font-heading text-lg">Schedule rules</CardTitle>
          <CardDescription>
            {WEEKDAY_EVENING_MINUTES} min evenings · {WEEKEND_BLOCK_MINUTES} min weekend blocks ·{" "}
            {SENIOR_SYSTEM_DESIGN_TOPICS.length} SD topics rotated · IB items cycle the full
            checklist.
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="flex flex-col gap-10">
        {weeks.map(({ week, days: weekDays }) => (
          <section key={week} className="space-y-4">
            <div className="rounded-xl border border-brand/25 bg-brand/5 px-4 py-3 shadow-sm">
              <SectionHeading as="h2" className="text-xl sm:text-2xl">
                Week {week}
              </SectionHeading>
              <p className="mt-1 text-sm text-muted-foreground">
                {formatWeekRangeLabel(weekDays)}
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {weekDays.map((d) => (
                <DayBlock key={d.dateKey} day={d} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
