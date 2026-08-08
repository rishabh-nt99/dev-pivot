"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { ArrowLeft, ChevronDown, ExternalLink } from "lucide-react";
import { useShallow } from "zustand/react/shallow";
import { getDsaHint, getDsaStudy } from "@/lib/dsa-study-content";
import type { DsaProblem, DsaStatus } from "@/lib/types";
import { usePrepStore } from "@/hooks/use-prep-store";
import { DifficultyBadge } from "@/components/devpivot/difficulty-badge";
import { DsaSolutionEditor } from "@/components/devpivot/dsa-solution-editor";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Eyebrow,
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

const MD_PROSE =
  "max-w-none overflow-auto rounded-lg border border-border bg-muted/30 p-4 text-sm leading-relaxed [&_code]:rounded [&_code]:bg-background/80 [&_code]:px-1 [&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_h2]:mb-2 [&_h2]:font-heading [&_h2]:text-base [&_h3]:mb-1.5 [&_h3]:font-medium";

const MD_SOLUTION =
  "max-w-none overflow-auto rounded-lg border border-dashed border-amber-500/25 bg-muted/20 p-4 text-sm leading-relaxed text-muted-foreground [&_code]:rounded [&_code]:bg-background/80 [&_code]:px-1 [&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_h2]:mb-2 [&_h2]:font-heading [&_h2]:text-base [&_h3]:mb-1.5 [&_h3]:font-medium";

type Props = {
  problem: DsaProblem;
};

export function DsaProblemPage({ problem }: Props) {
  const router = useRouter();
  const { status, setDsaStatus } = usePrepStore(
    useShallow((s) => ({
      status: s.dsa[problem.id]?.status ?? "not_started",
      setDsaStatus: s.setDsaStatus,
    }))
  );

  const study = React.useMemo(() => getDsaStudy(problem.id), [problem.id]);
  const hintData = React.useMemo(() => getDsaHint(problem.id), [problem.id]);
  const problemMd = study.problemMarkdown?.trim() ?? "";
  const solutionMd = study.solutionMarkdown?.trim() ?? "";
  const [hasUnsavedWorkspace, setHasUnsavedWorkspace] = React.useState(false);
  const saveWorkspaceRef = React.useRef<(() => void) | null>(null);

  React.useEffect(() => {
    if (!hasUnsavedWorkspace) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [hasUnsavedWorkspace]);

  const onBackToBoard = React.useCallback(() => {
    if (!hasUnsavedWorkspace) {
      router.push("/dsa");
      return;
    }
    const shouldSave = window.confirm(
      "You have unsaved workspace edits. Press OK to save before leaving, or Cancel to stay."
    );
    if (!shouldSave) return;
    saveWorkspaceRef.current?.();
    router.push("/dsa");
  }, [hasUnsavedWorkspace, router]);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToBoard}
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "inline-flex items-center gap-2"
          )}
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back to DSA board
        </button>
      </div>

      <section className="relative overflow-hidden rounded-2xl border border-border/80 bg-card p-5 shadow-sm before:absolute before:inset-x-0 before:top-0 before:h-0.5 before:bg-brand/35">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <PageHeading
              eyebrow={<Eyebrow>Blind 75</Eyebrow>}
              title={problem.title}
              titleClassName="text-2xl sm:text-3xl"
              description={
                <p className="text-sm text-muted-foreground">{problem.category}</p>
              }
              className="space-y-0"
            />
          </div>
          <DifficultyBadge difficulty={problem.difficulty} />
        </div>

        <div className="mt-3 flex flex-wrap items-start gap-2">
          <Badge variant="outline" className={cn(tagBrandClass)}>
            {hintData.pattern}
          </Badge>
          <span className="max-w-full break-words text-sm leading-relaxed text-muted-foreground">
            {hintData.hint}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <a
            href={problem.leetcodeUrl}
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
        </div>
      </section>

      <section className="relative grid gap-4 overflow-hidden rounded-2xl border border-border/80 bg-card p-5 shadow-sm before:absolute before:inset-x-0 before:top-0 before:h-0.5 before:bg-brand/35">
        <div className="grid gap-2 sm:max-w-[280px]">
          <Label htmlFor={`st-${problem.id}`}>Status</Label>
          <Select value={status} onValueChange={(v) => setDsaStatus(problem.id, v as DsaStatus)}>
            <SelectTrigger
              id={`st-${problem.id}`}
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

        <Collapsible defaultOpen className="rounded-lg border border-border/80">
          <CollapsibleTrigger type="button" className={accentCollapsibleTriggerClass}>
            <span>Problem</span>
            <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform duration-75" />
          </CollapsibleTrigger>
          <CollapsibleContent className="border-t border-border/80 px-3 pb-3 pt-3">
            <div className={MD_PROSE}>
              {problemMd ? (
                <ReactMarkdown>{problemMd}</ReactMarkdown>
              ) : (
                <p className="text-muted-foreground">Content coming soon.</p>
              )}
            </div>
          </CollapsibleContent>
        </Collapsible>

        <Collapsible defaultOpen className="rounded-lg border border-border/80">
          <CollapsibleTrigger type="button" className={accentCollapsibleTriggerClass}>
            <span>Solution (study guide)</span>
            <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform duration-75" />
          </CollapsibleTrigger>
          <CollapsibleContent className="border-t border-border/80 px-3 pb-3 pt-3">
            <div className={MD_SOLUTION}>
              {solutionMd ? (
                <ReactMarkdown>{solutionMd}</ReactMarkdown>
              ) : (
                <p className="text-muted-foreground">Content coming soon.</p>
              )}
            </div>
          </CollapsibleContent>
        </Collapsible>
      </section>

      <DsaSolutionEditor
        problemId={problem.id}
        onDirtyChange={setHasUnsavedWorkspace}
        registerSaveHandler={(save) => {
          saveWorkspaceRef.current = save;
        }}
      />
    </div>
  );
}
