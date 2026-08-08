"use client";

import * as React from "react";
import CodeMirror from "@uiw/react-codemirror";
import { useTheme } from "next-themes";
import { useShallow } from "zustand/react/shallow";
import { DSA_SOLUTION_LANGS, getLangExtension } from "@/lib/dsa-solution-languages";
import type { DsaSolutionLangId } from "@/lib/types";
import { usePrepStore } from "@/hooks/use-prep-store";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Eyebrow, SectionHeading } from "@/components/devpivot/page-typography";

type Props = {
  problemId: string;
  onDirtyChange?: (dirty: boolean) => void;
  registerSaveHandler?: (save: () => void) => void;
};

export function DsaSolutionEditor({ problemId, onDirtyChange, registerSaveHandler }: Props) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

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
  const [saveTick, setSaveTick] = React.useState(0);

  React.useEffect(() => {
    setLocal({ ...(usePrepStore.getState().dsa[problemId]?.solutions ?? {}) });
  }, [problemId, solutions]);

  const scheduleSave = React.useCallback(
    (lang: DsaSolutionLangId, code: string) => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        setDsaSolution(problemId, lang, code);
      }, 450);
    },
    [problemId, setDsaSolution]
  );

  const flushPendingSaves = React.useCallback(() => {
    if (saveTimer.current) {
      clearTimeout(saveTimer.current);
      saveTimer.current = null;
    }
    for (const l of DSA_SOLUTION_LANGS) {
      const next = local[l.id] ?? "";
      const prev = solutions[l.id] ?? "";
      if (next !== prev) {
        setDsaSolution(problemId, l.id, next);
      }
    }
    setSaveTick((x) => x + 1);
  }, [local, problemId, setDsaSolution, solutions]);

  React.useEffect(
    () => () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    },
    []
  );

  const hasUnsavedChanges = React.useMemo(
    () =>
      DSA_SOLUTION_LANGS.some((l) => (local[l.id] ?? "") !== (solutions[l.id] ?? "")),
    [local, solutions]
  );

  React.useEffect(() => {
    onDirtyChange?.(hasUnsavedChanges);
  }, [hasUnsavedChanges, onDirtyChange]);

  React.useEffect(() => {
    if (!registerSaveHandler) return;
    registerSaveHandler(flushPendingSaves);
  }, [flushPendingSaves, registerSaveHandler]);

  const cmTheme = resolvedTheme === "light" ? "light" : "dark";

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border/80 bg-card p-4 shadow-sm before:absolute before:inset-x-0 before:top-0 before:h-0.5 before:bg-brand/35">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Eyebrow className="mb-2">Workspace</Eyebrow>
          <SectionHeading as="h2" className="text-lg sm:text-xl">
            Your solutions
          </SectionHeading>
          <p className="mt-2 text-sm text-muted-foreground">
            Write and autosave your answer by language.
          </p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <Button type="button" variant="outline" size="sm" onClick={flushPendingSaves}>
            Save work
          </Button>
          <p className="text-xs text-muted-foreground">
            {hasUnsavedChanges
              ? "Unsaved edits pending"
              : saveTick > 0
                ? "Saved"
                : "All changes synced"}
          </p>
        </div>
      </div>
      <Tabs
        value={active}
        onValueChange={(v) => setActive(v as DsaSolutionLangId)}
        className="mt-3 flex min-h-0 flex-1 flex-col gap-3"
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
            <div className="flex h-[min(72vh,680px)] min-h-[300px] flex-col overflow-hidden rounded-xl border border-border bg-background">
              {mounted ? (
                <CodeMirror
                  value={local[l.id] ?? ""}
                  height="100%"
                  theme={cmTheme}
                  extensions={[getLangExtension(l.id)]}
                  className="h-full min-h-0 flex-1 overflow-auto text-sm [&_.cm-editor]:min-h-[280px] [&_.cm-editor]:outline-none [&_.cm-scroller]:font-mono"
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
                  Loading editor...
                </div>
              )}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
