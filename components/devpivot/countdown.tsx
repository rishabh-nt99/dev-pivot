"use client";

import * as React from "react";
import { PREP_TARGET_DATE } from "@/lib/constants";

function formatRemaining(ms: number) {
  if (ms <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const days = Math.floor(ms / 86400000);
  const hours = Math.floor((ms % 86400000) / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  return { days, hours, minutes, seconds };
}

export function Countdown() {
  const [mounted, setMounted] = React.useState(false);
  const [now, setNow] = React.useState(0);

  React.useEffect(() => {
    setMounted(true);
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const remaining = mounted
    ? PREP_TARGET_DATE.getTime() - now
    : 0;
  const { days, hours, minutes, seconds } = formatRemaining(remaining);
  const targetLabel = React.useMemo(
    () =>
      PREP_TARGET_DATE.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    []
  );

  return (
    <div className="rounded-xl border border-border bg-card/80 p-4 shadow-sm transition-colors duration-75">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {`Days until ${targetLabel} (local)`}
      </p>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg bg-muted/50 px-3 py-2 text-center">
          <div className="font-heading text-2xl font-semibold tabular-nums">{days}</div>
          <div className="text-xs text-muted-foreground">Days</div>
        </div>
        <div className="rounded-lg bg-muted/50 px-3 py-2 text-center">
          <div className="font-heading text-2xl font-semibold tabular-nums">{hours}</div>
          <div className="text-xs text-muted-foreground">Hours</div>
        </div>
        <div className="rounded-lg bg-muted/50 px-3 py-2 text-center">
          <div className="font-heading text-2xl font-semibold tabular-nums">{minutes}</div>
          <div className="text-xs text-muted-foreground">Minutes</div>
        </div>
        <div className="rounded-lg bg-muted/50 px-3 py-2 text-center">
          <div className="font-heading text-2xl font-semibold tabular-nums">{seconds}</div>
          <div className="text-xs text-muted-foreground">Seconds</div>
        </div>
      </div>
    </div>
  );
}
