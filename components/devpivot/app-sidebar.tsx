"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { NavLinks } from "@/components/devpivot/nav-links";
import { ModeToggle } from "@/components/mode-toggle";
import { cn } from "@/lib/utils";

export function AppSidebar() {
  const [density, setDensity] = React.useState<"compact" | "normal" | "wide">(
    "normal"
  );
  const collapsed = density === "compact";

  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-screen shrink-0 border-r border-sidebar-border/80 bg-sidebar/85 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-sidebar/70 transition-[width] duration-200 ease-out lg:flex lg:flex-col",
        density === "compact" && "w-[4.25rem]",
        density === "normal" && "w-64",
        density === "wide" && "w-80"
      )}
    >
      <div className="flex h-14 items-center justify-between gap-2 px-2">
        {!collapsed ? (
          <div className="truncate px-1 font-heading text-base font-semibold tracking-tight text-brand">
            DevPivot
          </div>
        ) : (
          <>
            <div
              className="flex size-9 shrink-0 items-center justify-center rounded-lg font-heading text-sm font-bold text-brand"
              aria-hidden
            >
              D
            </div>
            <span className="sr-only">DevPivot</span>
          </>
        )}
        <Button
          type="button"
          variant="ghost"
          size="icon-lg"
          className="min-h-11 min-w-11 shrink-0 transition-colors duration-75"
          onClick={() =>
            setDensity((d) =>
              d === "compact" ? "normal" : d === "normal" ? "wide" : "compact"
            )
          }
          aria-label="Toggle sidebar width"
        >
          {collapsed ? (
            <ChevronRight className="size-5" />
          ) : density === "wide" ? (
            <ChevronLeft className="size-5" />
          ) : (
            <ChevronRight className="size-5" />
          )}
        </Button>
      </div>
      <Separator />
      <div className="flex flex-1 flex-col overflow-y-auto">
        <NavLinks collapsed={collapsed} />
      </div>
      <Separator />
      <div className="flex items-center justify-center p-3">
        <ModeToggle />
      </div>
    </aside>
  );
}
