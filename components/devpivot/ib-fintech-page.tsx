"use client";

import { IB_CHECKLIST_DEFINITIONS } from "@/lib/ib-items";
import type { IbChecklistKey } from "@/lib/types";
import { usePrepStore } from "@/hooks/use-prep-store";
import { useShallow } from "zustand/react/shallow";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Eyebrow, PageHeading } from "@/components/devpivot/page-typography";

const SECTION_TITLES: Record<IbChecklistKey, { title: string; description: string }> = {
  "java-concurrency": {
    title: "Java Concurrency",
    description:
      "Multi-threading, ExecutorService, and the Java Memory Model—core for IB and low-latency desks.",
  },
  "sql-mastery": {
    title: "SQL Mastery",
    description:
      "Complex patterns: window functions, CTEs, indexing, and performance tuning for analytics workloads.",
  },
  "low-latency": {
    title: "Low Latency",
    description:
      "GC tuning tradeoffs, lock-free intuition, and profiling—without pretending one size fits all.",
  },
};

export function IbFintechPage() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8">
      <PageHeading
        eyebrow={<Eyebrow>Desk-ready depth</Eyebrow>}
        title="IB / Fintech Specialization"
        description="Checklists persist locally—use them to drive interview stories and to lift your overall readiness score."
      />

      <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
        {(Object.keys(IB_CHECKLIST_DEFINITIONS) as IbChecklistKey[]).map((key) => (
          <SectionCard key={key} section={key} />
        ))}
      </div>
    </div>
  );
}

function SectionCard({ section }: { section: IbChecklistKey }) {
  const meta = SECTION_TITLES[section];
  const items = IB_CHECKLIST_DEFINITIONS[section];

  return (
    <Card className="border-border/80">
      <CardHeader>
        <Eyebrow className="mb-2">Checklist</Eyebrow>
        <CardTitle className="font-heading text-xl">{meta.title}</CardTitle>
        <CardDescription>{meta.description}</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-2">
        {items.map((item) => (
          <IbRow key={item.id} section={section} itemId={item.id} label={item.label} />
        ))}
      </CardContent>
    </Card>
  );
}

function IbRow({
  section,
  itemId,
  label,
}: {
  section: IbChecklistKey;
  itemId: string;
  label: string;
}) {
  const { done, setIbItem } = usePrepStore(
    useShallow((s) => ({
      done: s.ibChecklist[section][itemId] ?? false,
      setIbItem: s.setIbItem,
    }))
  );

  return (
    <div id={`ib-${section}-${itemId}`} className="scroll-mt-24">
      <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border border-transparent px-2 py-2 transition-colors duration-75 hover:bg-muted/40">
        <Checkbox
          checked={done}
          onCheckedChange={(c) => setIbItem(section, itemId, c === true)}
          className="mt-0.5 size-5 shrink-0"
        />
        <span className="text-sm leading-snug">{label}</span>
      </label>
    </div>
  );
}
