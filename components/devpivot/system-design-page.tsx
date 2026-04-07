"use client";

import ReactMarkdown from "react-markdown";
import { READING_LIST_LINKS, SENIOR_SYSTEM_DESIGN_TOPICS } from "@/lib/constants";
import { SYSTEM_DESIGN_COVERAGE_AREAS } from "@/lib/system-design-benchmarks";
import { SYSTEM_DESIGN_PROMPTS } from "@/lib/system-design-prompts";
import { usePrepStore } from "@/hooks/use-prep-store";
import { useShallow } from "zustand/react/shallow";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDown, ExternalLink } from "lucide-react";
import {
  Eyebrow,
  PageHeading,
  accentCollapsibleTriggerClass,
  tagBrandClass,
} from "@/components/devpivot/page-typography";
import { cn } from "@/lib/utils";
import { SYSTEM_DESIGN_INTERVIEW_TEMPLATE } from "@/lib/system-design-content";

export function SystemDesignPage() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8">
      <PageHeading
        eyebrow={<Eyebrow>Architecture prep</Eyebrow>}
        title="System Design Deep-Dive"
        description="Senior-level distributed systems topics (4+ YOE). Mark topics as read to feed your readiness score."
      />

      <Card className="border-border/80">
        <CardHeader className="border-b border-brand/20 bg-brand/5">
          <Eyebrow className="mb-2 text-[0.65rem]">External</Eyebrow>
          <CardTitle className="font-heading text-xl">Reading list</CardTitle>
          <CardDescription>
            Curated starting points—pair with deep dives on Kafka, Redis, load balancing, and
            sharding in the theory library below.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          {READING_LIST_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-h-11 flex-col gap-1 rounded-lg border border-border bg-muted/20 p-4 transition-colors duration-75 hover:bg-muted/40"
            >
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground group-hover:underline">
                {link.label}
                <ExternalLink className="size-4 shrink-0" aria-hidden />
              </span>
              {link.description ? (
                <span className="text-sm text-muted-foreground">{link.description}</span>
              ) : null}
            </a>
          ))}
        </CardContent>
      </Card>

      <Card className="border-border/80">
        <CardHeader className="border-b border-brand/20 bg-brand/5">
          <Eyebrow className="mb-2 text-[0.65rem]">Audit</Eyebrow>
          <CardTitle className="font-heading text-xl">Coverage benchmark map</CardTitle>
          <CardDescription>
            Tracks what is already covered and where interview-relevant gaps were filled.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-2">
          {SYSTEM_DESIGN_COVERAGE_AREAS.map((row) => (
            <div
              key={row.id}
              className="rounded-lg border border-border/70 bg-muted/15 px-3 py-2 text-sm"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-foreground">{row.area}</span>
                <Badge
                  variant="outline"
                  className={cn(
                    "text-xs",
                    row.status === "covered"
                      ? "border-brand/35 bg-brand/10 text-brand"
                      : row.status === "partial"
                        ? "border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                        : "border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-400"
                  )}
                >
                  {row.status}
                </Badge>
              </div>
              <p className="mt-1 text-muted-foreground">{row.notes}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="border-border/80">
        <CardHeader>
          <Eyebrow className="mb-2 text-[0.65rem]">Method</Eyebrow>
          <CardTitle className="font-heading text-xl">Interview execution templates</CardTitle>
          <CardDescription>
            Use this structure in every mock so your answers are complete under time pressure.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2">
          <SectionCollapsible title="Clarifying questions" markdown={SYSTEM_DESIGN_INTERVIEW_TEMPLATE.clarifyingQuestions} />
          <SectionCollapsible title="Capacity template" markdown={SYSTEM_DESIGN_INTERVIEW_TEMPLATE.capacityTemplate} />
          <SectionCollapsible title="Tradeoff checklist" markdown={SYSTEM_DESIGN_INTERVIEW_TEMPLATE.tradeoffChecklist} />
          <SectionCollapsible title="Failure-mode checklist" markdown={SYSTEM_DESIGN_INTERVIEW_TEMPLATE.failureModeChecklist} />
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        {SENIOR_SYSTEM_DESIGN_TOPICS.map((topic) => (
          <TopicCard key={topic.id} topicId={topic.id} topic={topic} />
        ))}
      </div>

      <Card className="border-border/80">
        <CardHeader>
          <Eyebrow className="mb-2 text-[0.65rem]">Practice</Eyebrow>
          <CardTitle className="font-heading text-xl">Design prompt bank</CardTitle>
          <CardDescription>
            End-to-end prompts with deep-dive checklist and rubric. Mark each prompt after a timed mock.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 lg:grid-cols-2">
          {SYSTEM_DESIGN_PROMPTS.map((prompt) => (
            <PromptCard key={prompt.id} promptId={prompt.id} />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

const SECTION_MD =
  "max-h-[min(320px,50vh)] max-w-none overflow-auto rounded-lg border border-border/80 bg-muted/25 p-3 text-sm leading-relaxed text-foreground [&_code]:rounded [&_code]:bg-background/80 [&_code]:px-1 [&_li]:mt-1 [&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-5";

function TopicCard({
  topicId,
  topic,
}: {
  topicId: string;
  topic: (typeof SENIOR_SYSTEM_DESIGN_TOPICS)[number];
}) {
  const { read, setSdRead } = usePrepStore(
    useShallow((s) => ({
      read: s.systemDesignRead[topicId] ?? false,
      setSdRead: s.setSdRead,
    }))
  );

  return (
    <Card id={topicId} className="scroll-mt-24 border-border/80 transition-colors duration-75">
      <CardHeader className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <CardTitle className="font-heading text-lg leading-snug">{topic.title}</CardTitle>
          <div className="flex flex-wrap gap-1.5">
            {topic.tags?.map((t) => (
              <Badge
                key={t}
                variant="outline"
                className={cn("text-xs font-normal", tagBrandClass)}
              >
                {t}
              </Badge>
            ))}
          </div>
        </div>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-transparent px-1 py-1 transition-colors duration-75 hover:bg-muted/40">
          <Checkbox
            checked={read}
            onCheckedChange={(c) => setSdRead(topicId, c === true)}
            className="size-5"
          />
          <span className="text-sm font-medium leading-none">
            Mark as reviewed
          </span>
        </label>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand">Overview</p>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{topic.summary}</p>
        </div>

        <SectionCollapsible title="What to study" markdown={topic.whatToStudy} />
        <SectionCollapsible title="Tradeoffs" markdown={topic.tradeoffs} />
        <SectionCollapsible title="Interview angles" markdown={topic.interviewAngles} />
        <SectionCollapsible title="Pitfalls" markdown={topic.pitfalls} />
      </CardContent>
    </Card>
  );
}

function PromptCard({ promptId }: { promptId: string }) {
  const prompt = SYSTEM_DESIGN_PROMPTS.find((x) => x.id === promptId);
  const { done, setDone } = usePrepStore(
    useShallow((s) => ({
      done: s.systemDesignPractice[promptId] ?? false,
      setDone: s.setSdPracticeDone,
    }))
  );
  if (!prompt) return null;

  return (
    <Card className="border-border/80">
      <CardHeader className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="font-heading text-base leading-snug">{prompt.title}</CardTitle>
          <Badge
            variant="outline"
            className={cn(
              "text-xs",
              prompt.track === "banking"
                ? "border-brand/35 bg-brand/10 text-brand"
                : "border-border/70 bg-muted/30 text-muted-foreground"
            )}
          >
            {prompt.track}
          </Badge>
        </div>
        <CardDescription>{prompt.summary}</CardDescription>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-transparent px-1 py-1 transition-colors duration-75 hover:bg-muted/40">
          <Checkbox
            checked={done}
            onCheckedChange={(c) => setDone(promptId, c === true)}
            className="size-5"
          />
          <span className="text-sm font-medium leading-none">Mark prompt practiced</span>
        </label>
      </CardHeader>
      <CardContent className="space-y-3">
        <SectionCollapsible title="Deep-dive checklist" markdown={prompt.deepDiveChecklist} />
        <SectionCollapsible title="Rubric" markdown={prompt.rubric} />
      </CardContent>
    </Card>
  );
}

function SectionCollapsible({
  title,
  markdown,
}: {
  title: string;
  markdown: string;
}) {
  return (
    <Collapsible defaultOpen={false} className="rounded-lg border border-border/80">
      <CollapsibleTrigger type="button" className={accentCollapsibleTriggerClass}>
        <span>{title}</span>
        <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform duration-75" />
      </CollapsibleTrigger>
      <CollapsibleContent className="border-t border-border/80 px-3 pb-3 pt-2">
        <div className={SECTION_MD}>
          <ReactMarkdown>{markdown}</ReactMarkdown>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
