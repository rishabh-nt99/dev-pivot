"use client";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { mergePrepState } from "@/lib/prep-defaults";
import { PREP_STORAGE_KEY } from "@/lib/types";
import type {
  DsaSolutionLangId,
  DsaStatus,
  IbChecklistKey,
  PrepPersistedState,
} from "@/lib/types";

type PrepActions = {
  setDsaStatus: (id: string, status: DsaStatus) => void;
  setDsaSolution: (id: string, lang: DsaSolutionLangId, code: string) => void;
  setSdRead: (id: string, read: boolean) => void;
  setSdPracticeDone: (id: string, done: boolean) => void;
  setIbItem: (section: IbChecklistKey, itemId: string, done: boolean) => void;
  resetAll: () => void;
};

export type PrepStore = PrepPersistedState & PrepActions;

const buildInitial = (): PrepPersistedState => mergePrepState(undefined);
const PREP_STATE_URL = "/api/prep-state";
const LOCAL_FALLBACK_KEY = PREP_STORAGE_KEY;

function readLocalFallback(): string | null {
  try {
    return window.localStorage.getItem(LOCAL_FALLBACK_KEY);
  } catch {
    return null;
  }
}

function writeLocalFallback(value: string): void {
  try {
    window.localStorage.setItem(LOCAL_FALLBACK_KEY, value);
  } catch {
    // Ignore local storage write failures (private mode/quota).
  }
}

function removeLocalFallback(): void {
  try {
    window.localStorage.removeItem(LOCAL_FALLBACK_KEY);
  } catch {
    // Ignore local storage delete failures.
  }
}

const remoteStorage = {
  async getItem(_name: string): Promise<string | null> {
    if (typeof window === "undefined") {
      return null;
    }
    try {
      const res = await fetch(PREP_STATE_URL, { cache: "no-store" });
      if (!res.ok) {
        console.error("[prep-store] Failed to read remote state", res.status);
        return readLocalFallback();
      }
      const data = (await res.json()) as { value?: string | null };
      if (typeof data.value === "string") {
        writeLocalFallback(data.value);
        return data.value;
      }
      return readLocalFallback();
    } catch (error) {
      console.error("[prep-store] Remote read threw error", error);
      return readLocalFallback();
    }
  },
  async setItem(_name: string, value: string): Promise<void> {
    if (typeof window === "undefined") {
      return;
    }
    // Keep local state durable even if remote API is unavailable.
    writeLocalFallback(value);
    try {
      const res = await fetch(PREP_STATE_URL, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value }),
      });
      if (!res.ok) {
        console.error("[prep-store] Failed to save remote state", res.status);
      }
    } catch (error) {
      console.error("[prep-store] Remote save threw error", error);
    }
  },
  async removeItem(_name: string): Promise<void> {
    if (typeof window === "undefined") {
      return;
    }
    removeLocalFallback();
    try {
      const res = await fetch(PREP_STATE_URL, { method: "DELETE" });
      if (!res.ok) {
        console.error("[prep-store] Failed to delete remote state", res.status);
      }
    } catch (error) {
      console.error("[prep-store] Remote delete threw error", error);
    }
  },
};

export const usePrepStore = create<PrepStore>()(
  persist(
    (set) => ({
      ...buildInitial(),
      setDsaStatus: (id, status) =>
        set((s) => {
          const row = s.dsa[id] ?? {
            status: "not_started" as const,
            solutions: {},
          };
          return {
            dsa: {
              ...s.dsa,
              [id]: {
                ...row,
                status,
              },
            },
          };
        }),
      setDsaSolution: (id, lang, code) =>
        set((s) => {
          const row = s.dsa[id] ?? {
            status: "not_started" as const,
            solutions: {},
          };
          return {
            dsa: {
              ...s.dsa,
              [id]: {
                ...row,
                solutions: { ...(row.solutions ?? {}), [lang]: code },
              },
            },
          };
        }),
      setSdRead: (id, read) =>
        set((s) => ({
          systemDesignRead: { ...s.systemDesignRead, [id]: read },
        })),
      setSdPracticeDone: (id, done) =>
        set((s) => ({
          systemDesignPractice: { ...s.systemDesignPractice, [id]: done },
        })),
      setIbItem: (section, itemId, done) =>
        set((s) => ({
          ibChecklist: {
            ...s.ibChecklist,
            [section]: {
              ...s.ibChecklist[section],
              [itemId]: done,
            },
          },
        })),
      resetAll: () => set(buildInitial()),
    }),
    {
      name: PREP_STORAGE_KEY,
      storage: createJSONStorage(() => remoteStorage),
      merge: (persistedState, currentState) => {
        const mergedSlice = mergePrepState(
          persistedState ?? {
            version: currentState.version,
            dsa: currentState.dsa,
            systemDesignRead: currentState.systemDesignRead,
            systemDesignPractice: currentState.systemDesignPractice,
            ibChecklist: currentState.ibChecklist,
          }
        );
        return {
          ...currentState,
          ...mergedSlice,
        };
      },
      partialize: (s) => ({
        version: s.version,
        dsa: s.dsa,
        systemDesignRead: s.systemDesignRead,
        systemDesignPractice: s.systemDesignPractice,
        ibChecklist: s.ibChecklist,
      }),
    }
  )
);

// All hydration is handled by Zustand's `persist` middleware.
