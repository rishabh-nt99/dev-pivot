"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronDown, ExternalLink } from "lucide-react";
import { useShallow } from "zustand/react/shallow";
import ReactMarkdown from "react-markdown";
import { BLIND_75 } from "@/lib/constants";
import { getAllDsaPatterns, getDsaHint, getDsaStudy } from "@/lib/dsa-study-content";
import { usePrepStore } from "@/hooks/use-prep-store";
import type { DsaCategory, DsaStatus } from "@/lib/types";
import { DifficultyBadge } from "@/components/devpivot/difficulty-badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  PageHeading,
  accentCollapsibleTriggerClass,
  tagBrandClass,
} from "@/components/devpivot/page-typography";
import { cn } from "@/lib/utils";

const STATUS_OPTIONS: { value: DsaStatus; label: string }[] = [
  { value: "not_started", label: "Not Started" },
  { value: "in_progress", label: "In Progress" },
  { value: "solved", label: "Solved" },
  { value: "needs_review", label: "Needs Review" },
];
const STATUS_LABEL: Record<DsaStatus, string> = {
  not_started: "Not Started",
  in_progress: "In Progress",
  solved: "Solved",
  needs_review: "Needs Review",
};

function statusSelectClass(status: DsaStatus): string {
  if (status === "solved") return "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
  if (status === "in_progress") return "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300";
  if (status === "needs_review") return "border-orange-500/40 bg-orange-500/10 text-orange-700 dark:text-orange-300";
  return "border-border bg-background text-foreground";
}

function orderedCategories(): DsaCategory[] {
  const out: DsaCategory[] = [];
  const seen = new Set<string>();
  for (const p of BLIND_75) {
    if (!seen.has(p.category)) {
      seen.add(p.category);
      out.push(p.category);
    }
  }
  return out;
}

const MD_PROSE =
  "max-h-[220px] min-h-[80px] max-w-none overflow-auto rounded-lg border border-border bg-muted/30 p-3 text-sm leading-relaxed [&_code]:rounded [&_code]:bg-background/80 [&_code]:px-1 [&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_h2]:mb-2 [&_h2]:font-heading [&_h2]:text-base [&_h3]:mb-1.5 [&_h3]:font-medium";

const MD_SOLUTION =
  "max-h-[220px] min-h-[80px] max-w-none overflow-auto rounded-lg border border-dashed border-amber-500/25 bg-muted/20 p-3 text-sm leading-relaxed text-muted-foreground [&_code]:rounded [&_code]:bg-background/80 [&_code]:px-1 [&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_h2]:mb-2 [&_h2]:font-heading [&_h2]:text-base [&_h3]:mb-1.5 [&_h3]:font-medium";

export function DsaBoard() {
  const [query, setQuery] = React.useState("");
  const [catFilter, setCatFilter] = React.useState<"all" | DsaCategory>("all");
  const [patternFilter, setPatternFilter] = React.useState<"all" | string>("all");
  const categories = React.useMemo(() => orderedCategories(), []);
  const patterns = React.useMemo(() => getAllDsaPatterns(), []);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return BLIND_75.filter((p) => {
      if (catFilter !== "all" && p.category !== catFilter) return false;
      const hint = getDsaHint(p.id);
      if (patternFilter !== "all" && hint.pattern !== patternFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        hint.pattern.toLowerCase().includes(q)
      );
    });
  }, [query, catFilter, patternFilter]);

  const grouped = React.useMemo(() => {
    const map = new Map<DsaCategory, typeof BLIND_75>();
    for (const c of categories) map.set(c, []);
    for (const p of filtered) {
      const list = map.get(p.category);
      if (list) list.push(p);
    }
    return map;
  }, [categories, filtered]);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8">
      <PageHeading
        title="DSA Mastery"
        description="Blind 75—study panels, multi-language code solutions (saved to your server JSON store), and progress tracking."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
        <div className="grid w-full gap-2 sm:max-w-xs">
          <Label htmlFor="dsa-search">Search</Label>
          <Input
            id="dsa-search"
            placeholder="Filter by title…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="min-h-11 transition-colors duration-75"
          />
        </div>
        <div className="grid w-full gap-2 sm:max-w-[220px]">
          <Label htmlFor="dsa-cat">Category</Label>
          <Select
            value={catFilter}
            onValueChange={(v) => setCatFilter(v as "all" | DsaCategory)}
          >
            <SelectTrigger id="dsa-cat" className="min-h-11 w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid w-full gap-2 sm:max-w-[220px]">
          <Label htmlFor="dsa-pattern">Pattern</Label>
          <Select value={patternFilter} onValueChange={(v) => setPatternFilter(v ?? "all")}>
            <SelectTrigger id="dsa-pattern" className="min-h-11 w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All patterns</SelectItem>
              {patterns.map((p) => (
                <SelectItem key={p} value={p}>
                  {p}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {categories.map((category) => {
          const problems = grouped.get(category) ?? [];
          if (problems.length === 0) return null;
          return (
            <Collapsible
              key={category}
              defaultOpen
              className="relative overflow-hidden rounded-2xl border border-border/70 bg-card text-card-foreground shadow-sm before:absolute before:inset-x-0 before:top-0 before:h-0.5 before:bg-brand/35"
            >
              <CollapsibleTrigger
                type="button"
                className={cn(
                  "flex h-12 w-full min-h-11 items-center justify-between rounded-t-xl px-4 text-left font-heading text-base font-semibold transition-colors duration-75 hover:bg-muted/50 [&[aria-expanded=true]_svg]:rotate-180",
                  "border-l-2 border-brand/45 pl-3"
                )}
              >
                <span>
                  {category}
                  <span className="ml-2 text-sm font-normal text-muted-foreground">
                    ({problems.length})
                  </span>
                </span>
                <ChevronDown className="size-5 shrink-0 transition-transform duration-75" />
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className="grid gap-4 border-t border-border/70 p-4 lg:grid-cols-2 lg:gap-5">
                  {problems.map((p) => (
                    <ProblemCard key={p.id} problemId={p.id} meta={p} />
                  ))}
                </div>
              </CollapsibleContent>
            </Collapsible>
          );
        })}
      </div>
    </div>
  );
}

function ProblemCard({
  problemId,
  meta,
}: {
  problemId: string;
  meta: (typeof BLIND_75)[number];
}) {
  const { status, setDsaStatus } = usePrepStore(
    useShallow((s) => ({
      status: s.dsa[problemId]?.status ?? "not_started",
      setDsaStatus: s.setDsaStatus,
    }))
  );

  const study = React.useMemo(() => getDsaStudy(problemId), [problemId]);
  const hintData = React.useMemo(() => getDsaHint(problemId), [problemId]);
  const problemMd = study.problemMarkdown?.trim() ?? "";
  const solutionMd = study.solutionMarkdown?.trim() ?? "";

  return (
    <Card
      id={problemId}
      className="scroll-mt-24 h-full transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md"
    >
      <CardHeader className="flex h-full flex-col gap-3 space-y-0 pb-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <CardTitle className="font-heading text-base font-semibold leading-snug">
            {meta.title}
          </CardTitle>
          <DifficultyBadge difficulty={meta.difficulty} />
        </div>
        <div className="flex flex-wrap items-start gap-2">
          <Badge variant="outline" className={cn(tagBrandClass)}>
            {hintData.pattern}
          </Badge>
          <span className="max-w-full break-words text-xs leading-relaxed text-muted-foreground">
            {hintData.hint}
          </span>
        </div>
        <div className="mt-auto flex flex-wrap items-center gap-2">
          <a
            href={meta.leetcodeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 py-1.5 text-sm font-medium text-foreground",
              "transition-colors duration-75 hover:bg-muted hover:underline"
            )}
          >
            Open on LeetCode
            <ExternalLink className="size-4" aria-hidden />
          </a>
          <Link
            href={`/dsa/${problemId}`}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "min-h-10")}
          >
            Open workspace
          </Link>
        </div>
      </CardHeader>
      <CardContent className="flex h-full flex-col space-y-3 pt-0">
        <Collapsible defaultOpen={false} className="rounded-lg border border-border/80">
          <CollapsibleTrigger
            type="button"
            className={accentCollapsibleTriggerClass}
          >
            <span>Problem</span>
            <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform duration-75" />
          </CollapsibleTrigger>
          <CollapsibleContent className="border-t border-border/80 px-3 pb-3 pt-2">
            <div className={MD_PROSE}>
              {problemMd ? (
                <ReactMarkdown>{problemMd}</ReactMarkdown>
              ) : (
                <p className="text-muted-foreground">Content coming soon.</p>
              )}
            </div>
          </CollapsibleContent>
        </Collapsible>

        <Collapsible defaultOpen={false} className="rounded-lg border border-border/80">
          <CollapsibleTrigger
            type="button"
            className={accentCollapsibleTriggerClass}
          >
            <span>Solution (study guide)</span>
            <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform duration-75" />
          </CollapsibleTrigger>
          <CollapsibleContent className="border-t border-border/80 px-3 pb-3 pt-2">
            <div className={MD_SOLUTION}>
              {solutionMd ? (
                <ReactMarkdown>{solutionMd}</ReactMarkdown>
              ) : (
                <p className="text-muted-foreground">Content coming soon.</p>
              )}
            </div>
          </CollapsibleContent>
        </Collapsible>

        <div className="mt-auto grid gap-2">
          <Label htmlFor={`st-${problemId}`}>Status</Label>
          <Select
            value={status}
            onValueChange={(v) => setDsaStatus(problemId, v as DsaStatus)}
          >
            <SelectTrigger
              id={`st-${problemId}`}
              className={cn("min-h-11 w-full transition-colors duration-75", statusSelectClass(status))}
            >
              <SelectValue>{STATUS_LABEL[status]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
}
