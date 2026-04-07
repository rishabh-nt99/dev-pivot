"use client";

import { useShallow } from "zustand/react/shallow";
import { usePrepStore } from "@/hooks/use-prep-store";
import { categoryBreakdown } from "@/lib/scores";
import { cn } from "@/lib/utils";

function Bar({ label, value }: { label: string; value: number }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className="tabular-nums text-muted-foreground">{value}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            "h-full rounded-full bg-brand transition-[width] duration-75 ease-out"
          )}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

export function CategoryBreakdown() {
  const { dsa, systemDesign, ibFintech } = usePrepStore(
    useShallow((s) =>
      categoryBreakdown({
        version: s.version,
        dsa: s.dsa,
        systemDesignRead: s.systemDesignRead,
        systemDesignPractice: s.systemDesignPractice,
        ibChecklist: s.ibChecklist,
      })
    )
  );

  return (
    <div className="space-y-4">
      <Bar label="DSA Mastery" value={dsa} />
      <Bar label="System Design" value={systemDesign} />
      <Bar label="IB / Fintech" value={ibFintech} />
    </div>
  );
}
