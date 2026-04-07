"use client";

import { usePrepStore } from "@/hooks/use-prep-store";
import { readinessScorePercent } from "@/lib/scores";
import { cn } from "@/lib/utils";

const R = 52;
const CIRC = 2 * Math.PI * R;

export function ReadinessRing({ className }: { className?: string }) {
  const score = usePrepStore((s) =>
    readinessScorePercent({
      version: s.version,
      dsa: s.dsa,
      systemDesignRead: s.systemDesignRead,
      systemDesignPractice: s.systemDesignPractice,
      ibChecklist: s.ibChecklist,
    })
  );

  const offset = CIRC * (1 - score / 100);

  return (
    <div
      className={cn(
        "relative flex aspect-square w-full max-w-[220px] items-center justify-center",
        className
      )}
    >
      <svg
        className="-rotate-90"
        viewBox="0 0 120 120"
        aria-hidden
      >
        <circle
          cx="60"
          cy="60"
          r={R}
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          className="text-muted/40"
        />
        <circle
          cx="60"
          cy="60"
          r={R}
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          strokeDasharray={CIRC}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="text-brand transition-[stroke-dashoffset] duration-75 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5 text-center">
        <span className="font-heading text-4xl font-semibold tabular-nums tracking-tight text-brand">
          {score}
        </span>
        <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Readiness
        </span>
      </div>
    </div>
  );
}
