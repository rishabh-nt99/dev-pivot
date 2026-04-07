"use client";

import * as React from "react";
import Link from "next/link";
import { ReadinessRing } from "@/components/devpivot/readiness-ring";
import { Countdown } from "@/components/devpivot/countdown";
import { CategoryBreakdown } from "@/components/devpivot/category-breakdown";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Eyebrow, PageHeading } from "@/components/devpivot/page-typography";
import { Progress } from "@/components/ui/progress";
import { PREP_TARGET_DATE } from "@/lib/constants";
import {
  findPlanDayForDate,
  formatDateKey,
  formatPlanCalendarDate,
  getStudyPlanDays,
  STUDY_PLAN_START_DATE,
  type StudyTask,
} from "@/lib/study-plan";

function taskKindLabel(kind: StudyTask["kind"]): string {
  if (kind === "dsa") return "DSA";
  if (kind === "sd") return "SD";
  return "IB";
}

function TimeLeftProgress() {
  const [mounted, setMounted] = React.useState(false);
  const [now, setNow] = React.useState(0);

  React.useEffect(() => {
    setMounted(true);
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 60000);
    return () => window.clearInterval(id);
  }, []);

  const start = STUDY_PLAN_START_DATE.getTime();
  const end = PREP_TARGET_DATE.getTime();
  const total = Math.max(end - start, 1);
  const current = mounted ? now : start;
  const elapsed = Math.min(Math.max(current - start, 0), total);
  const leftPct = Math.max(0, Math.round(((total - elapsed) / total) * 100));

  return (
    <Card className="border-border/80 transition-colors duration-75">
      <CardHeader className="pb-2">
        <CardTitle className="font-heading text-base">Prep timeline</CardTitle>
        <CardDescription>How much time is still left until target date.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-medium">Time left</span>
          <span className="tabular-nums text-muted-foreground">{leftPct}%</span>
        </div>
        <Progress value={leftPct} />
      </CardContent>
    </Card>
  );
}

function TodayStudyCard() {
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const todayKey = React.useMemo(
    () => (mounted ? formatDateKey(new Date()) : ""),
    [mounted]
  );
  const startKey = formatDateKey(STUDY_PLAN_START_DATE);
  const endKey = formatDateKey(PREP_TARGET_DATE);

  const day = React.useMemo(() => {
    if (!mounted) return undefined;
    return findPlanDayForDate(getStudyPlanDays(), new Date());
  }, [mounted]);

  if (!mounted) {
    return (
      <Card className="border-border/80 transition-colors duration-75">
        <CardHeader>
          <CardTitle className="font-heading text-lg">Today</CardTitle>
          <CardDescription>Loading your session…</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (todayKey < startKey) {
    return (
      <Card className="border-border/80 transition-colors duration-75">
        <CardHeader>
          <CardTitle className="font-heading text-lg">Today</CardTitle>
          <CardDescription>
            Study plan begins {startKey}. Full calendar on the Study plan page.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link
            href="/study-plan"
            className="text-sm font-medium text-foreground underline-offset-4 hover:underline"
          >
            Open study plan
          </Link>
        </CardContent>
      </Card>
    );
  }

  if (todayKey > endKey) {
    return (
      <Card className="border-border/80 transition-colors duration-75">
        <CardHeader>
          <CardTitle className="font-heading text-lg">Today</CardTitle>
          <CardDescription>
            You are past the prep target ({endKey}). Keep cycling Blind 75 and SD reviews.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link
            href="/study-plan"
            className="text-sm font-medium text-foreground underline-offset-4 hover:underline"
          >
            View historical plan
          </Link>
        </CardContent>
      </Card>
    );
  }

  if (!day) {
    return null;
  }

  return (
    <Card className="border-border/80 transition-colors duration-75">
      <CardHeader className="space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="font-heading text-lg">Today</CardTitle>
          <Badge variant={day.isWeekend ? "secondary" : "outline"} className="font-normal">
            ~{day.timeBudgetMinutes} min
          </Badge>
        </div>
        <CardDescription>
          {day.label} · {formatPlanCalendarDate(day.dateKey)} ·{" "}
          <Link
            href="/study-plan"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Full plan
          </Link>
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        <ul className="grid gap-2">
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
      </CardContent>
    </Card>
  );
}

export function DashboardHome() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8">
      <PageHeading
        eyebrow={<Eyebrow>Overview</Eyebrow>}
        title="Interview readiness"
        description="DevPivot tracks DSA progress, senior system design theory, and IB / fintech depth—optimized for desktop, iPad, and phone."
      />

      <div className="grid gap-6 lg:grid-cols-2 lg:gap-8 xl:grid-cols-[1fr_1.2fr]">
        <Card className="border-border/80 transition-colors duration-75">
          <CardHeader>
            <Eyebrow className="mb-2">At a glance</Eyebrow>
            <CardTitle className="font-heading text-xl">Readiness score</CardTitle>
            <CardDescription>
              Weighted blend: 45% DSA, 35% system design reads, 20% IB checklists.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-6 sm:flex-row sm:items-start sm:justify-between">
            <ReadinessRing />
            <div className="w-full min-w-0 flex-1 space-y-4 pt-1">
              <CategoryBreakdown />
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-6">
          <TimeLeftProgress />
          <Countdown />
          <TodayStudyCard />
          <Card className="border-border/80 transition-colors duration-75">
            <CardHeader>
              <CardTitle className="font-heading text-lg">Quick links</CardTitle>
              <CardDescription>
                Jump into modules from the sidebar or open on mobile via the menu.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Use{" "}
              <span className="font-medium text-foreground">DSA Mastery</span> for Blind
              75 tracking,{" "}
              <span className="font-medium text-foreground">System Design</span> for
              distributed theory, and{" "}
              <span className="font-medium text-foreground">IB / Fintech</span> for Java,
              SQL, and low-latency drills.
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
