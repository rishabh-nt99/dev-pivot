"use client";

import * as React from "react";
import CodeMirror from "@uiw/react-codemirror";
import { useTheme } from "next-themes";
import { useShallow } from "zustand/react/shallow";
import { DSA_SOLUTION_LANGS, getLangExtension } from "@/lib/dsa-solution-languages";
import type { DsaSolutionLangId } from "@/lib/types";
import { usePrepStore } from "@/hooks/use-prep-store";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Code2 } from "lucide-react";

const PANEL_WIDTH_KEY = "dsa-solution-panel-width";
const PANEL_MIN = 320;
const PANEL_MAX_CAP = 1200;

function clampPanelWidth(px: number, vw: number) {
  const cap = Math.min(PANEL_MAX_CAP, vw * 0.96);
  return Math.min(Math.max(px, PANEL_MIN), cap);
}

type Props = {
  problemId: string;
  title: string;
};

export function DsaSolutionSheet({ problemId, title }: Props) {
  const [open, setOpen] = React.useState(false);
  const [panelW, setPanelW] = React.useState(560);
  const [resizing, setResizing] = React.useState(false);
  const dragRef = React.useRef<{ startX: number; startW: number } | null>(null);
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(PANEL_WIDTH_KEY);
      if (raw) {
        const n = parseInt(raw, 10);
        if (!Number.isNaN(n)) {
          setPanelW(clampPanelWidth(n, window.innerWidth));
        }
      }
    } catch {
      /* ignore */
    }
  }, []);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const onResize = () =>
      setPanelW((w) => clampPanelWidth(w, window.innerWidth));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const persistPanelWidth = React.useCallback((w: number) => {
    try {
      localStorage.setItem(PANEL_WIDTH_KEY, String(Math.round(w)));
    } catch {
      /* ignore */
    }
  }, []);

  const onResizePointerDown = React.useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault();
      e.stopPropagation();
      dragRef.current = {
        startX: e.clientX,
        startW: panelW,
      };
      setResizing(true);
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    },
    [panelW]
  );

  const onResizePointerMove = React.useCallback((e: React.PointerEvent) => {
    if (!dragRef.current) return;
    const { startX, startW } = dragRef.current;
    const delta = startX - e.clientX;
    setPanelW(clampPanelWidth(startW + delta, window.innerWidth));
  }, []);

  const finishResize = React.useCallback(() => {
    if (!dragRef.current) return;
    dragRef.current = null;
    setResizing(false);
    setPanelW((w) => {
      persistPanelWidth(w);
      return w;
    });
  }, [persistPanelWidth]);

  const onResizePointerUp = React.useCallback(
    (e: React.PointerEvent) => {
      if (!dragRef.current) return;
      try {
        (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      finishResize();
    },
    [finishResize]
  );

  const { solutions, setDsaSolution } = usePrepStore(
    useShallow((s) => ({
      solutions: s.dsa[problemId]?.solutions ?? {},
      setDsaSolution: s.setDsaSolution,
    }))
  );

  const [local, setLocal] = React.useState<Partial<Record<DsaSolutionLangId, string>>>(
    {}
  );
  const [active, setActive] = React.useState<DsaSolutionLangId>("python");

  const saveTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const scheduleSave = React.useCallback(
    (lang: DsaSolutionLangId, code: string) => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        setDsaSolution(problemId, lang, code);
      }, 450);
    },
    [problemId, setDsaSolution]
  );

  React.useEffect(
    () => () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    },
    []
  );

  const filledCount = React.useMemo(
    () =>
      DSA_SOLUTION_LANGS.filter((l) => (solutions[l.id] ?? "").trim().length > 0)
        .length,
    [solutions]
  );

  const cmTheme = resolvedTheme === "light" ? "light" : "dark";

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="min-h-10 gap-2"
        onClick={() => {
          setLocal({
            ...(usePrepStore.getState().dsa[problemId]?.solutions ?? {}),
          });
          setOpen(true);
        }}
      >
        <Code2 className="size-4" aria-hidden />
        My solutions
        {filledCount > 0 ? (
          <span className="rounded-full bg-muted px-1.5 text-xs tabular-nums text-muted-foreground">
            {filledCount}
          </span>
        ) : null}
      </Button>
      <Sheet
        open={open}
        onOpenChange={(next) => {
          if (!next) {
            if (saveTimer.current) clearTimeout(saveTimer.current);
            for (const l of DSA_SOLUTION_LANGS) {
              setDsaSolution(problemId, l.id, local[l.id] ?? "");
            }
          }
          setOpen(next);
        }}
      >
      <SheetContent
        side="right"
        style={{
          width: panelW,
          minWidth: PANEL_MIN,
          maxWidth: "min(1200px, 96vw)",
        }}
        className="relative gap-0 overflow-hidden p-0 !max-w-none sm:!max-w-none"
        showCloseButton
      >
        <div
          className="pointer-events-auto absolute inset-y-0 left-0 z-40 flex w-4 cursor-ew-resize touch-none items-center justify-center select-none"
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize solutions panel"
          onPointerDown={onResizePointerDown}
          onPointerMove={onResizePointerMove}
          onPointerUp={onResizePointerUp}
          onPointerCancel={onResizePointerUp}
          onLostPointerCapture={finishResize}
        >
          <span
            className={
              resizing
                ? "h-16 w-1.5 rounded-full bg-primary shadow-sm ring-2 ring-primary/25"
                : "h-14 w-1.5 rounded-full bg-muted-foreground/35 shadow-sm ring-1 ring-border transition-colors hover:bg-primary/70 hover:ring-primary/20"
            }
          />
        </div>
        <SheetHeader className="border-b border-border pl-6 pr-4 pb-3 pt-4">
          <SheetTitle className="font-heading text-lg">Your solutions</SheetTitle>
          <SheetDescription className="line-clamp-2">{title}</SheetDescription>
        </SheetHeader>
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden pl-4 pr-2 pb-4 sm:pl-6 sm:pr-4">
          <Tabs
            value={active}
            onValueChange={(v) => setActive(v as DsaSolutionLangId)}
            className="flex min-h-0 flex-1 flex-col gap-3 pt-3"
          >
            <TabsList className="h-auto w-full shrink-0 flex-wrap justify-start gap-1 overflow-x-auto bg-muted/40 p-1">
              {DSA_SOLUTION_LANGS.map((l) => (
                <TabsTrigger
                  key={l.id}
                  value={l.id}
                  className="min-h-9 shrink-0 px-3 text-xs sm:text-sm"
                >
                  {l.label}
                </TabsTrigger>
              ))}
            </TabsList>
            {DSA_SOLUTION_LANGS.map((l) => (
              <TabsContent
                key={l.id}
                value={l.id}
                className="mt-0 min-h-0 flex-1 overflow-hidden data-[state=inactive]:hidden"
              >
                <div className="flex h-[min(70vh,560px)] min-h-[280px] flex-col overflow-hidden rounded-lg border border-border bg-background">
                  {mounted ? (
                    <CodeMirror
                      value={local[l.id] ?? ""}
                      height="100%"
                      theme={cmTheme}
                      extensions={[getLangExtension(l.id)]}
                      className="h-full min-h-0 flex-1 overflow-auto text-sm [&_.cm-editor]:min-h-[260px] [&_.cm-editor]:outline-none [&_.cm-scroller]:font-mono"
                      basicSetup={{
                        lineNumbers: true,
                        foldGutter: true,
                        dropCursor: false,
                        allowMultipleSelections: false,
                      }}
                      onChange={(v) => {
                        setLocal((prev) => ({ ...prev, [l.id]: v }));
                        scheduleSave(l.id, v);
                      }}
                    />
                  ) : (
                    <div className="flex flex-1 items-center justify-center p-6 text-sm text-muted-foreground">
                      Loading editor…
                    </div>
                  )}
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  Autosaves to your shared JSON store. Switch tabs to add another language.
                </p>
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </SheetContent>
      </Sheet>
    </>
  );
}
