"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import {
  SYNTHETIC_DEMO_AI_ANALYSES,
  SYNTHETIC_DEMO_COMPLAINTS,
  SYNTHETIC_DEMO_NOTIFICATIONS,
  SYNTHETIC_DEMO_RESOLUTIONS,
} from "@/data/mock/seedComplaints";
import type {
  AIAnalysisResult,
  Complaint,
  DemoNotification,
  ResolutionEvidence,
} from "@/types";
import type { DemoRole } from "./contracts";

export const DEMO_STORAGE_KEY = "civicproof_synthetic_demo_state_v1";

interface PersistedDemoState {
  readonly isSyntheticDemoState: true;
  readonly activeRole: DemoRole;
  readonly complaints: readonly Complaint[];
  readonly aiAnalyses: readonly AIAnalysisResult[];
  readonly resolutions: readonly ResolutionEvidence[];
  readonly notifications: readonly DemoNotification[];
}

const DEFAULT_DEMO_STATE: PersistedDemoState = {
  isSyntheticDemoState: true,
  activeRole: "public",
  complaints: SYNTHETIC_DEMO_COMPLAINTS,
  aiAnalyses: SYNTHETIC_DEMO_AI_ANALYSES,
  resolutions: SYNTHETIC_DEMO_RESOLUTIONS,
  notifications: SYNTHETIC_DEMO_NOTIFICATIONS,
};

let cachedClientState: PersistedDemoState | null = null;
const listeners = new Set<() => void>();

function isValidPersistedState(
  parsed: unknown
): parsed is PersistedDemoState {
  if (!parsed || typeof parsed !== "object") return false;
  const candidate = parsed as Partial<PersistedDemoState>;
  return (
    candidate.isSyntheticDemoState === true &&
    Array.isArray(candidate.complaints) &&
    Array.isArray(candidate.aiAnalyses) &&
    Array.isArray(candidate.resolutions) &&
    Array.isArray(candidate.notifications) &&
    (candidate.activeRole === "public" ||
      candidate.activeRole === "citizen" ||
      candidate.activeRole === "officer")
  );
}

function readClientSnapshot(): PersistedDemoState {
  if (cachedClientState) {
    return cachedClientState;
  }

  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isValidPersistedState(parsed)) {
        cachedClientState = parsed;
        return cachedClientState;
      }
    }
  } catch {
    // Ignore malformed localStorage and fall back to default synthetic seed.
  }

  cachedClientState = DEFAULT_DEMO_STATE;
  return cachedClientState;
}

function getServerSnapshot(): PersistedDemoState {
  return DEFAULT_DEMO_STATE;
}

function emitChange(): void {
  listeners.forEach((listener) => listener());
}

function writeClientState(nextState: PersistedDemoState): void {
  cachedClientState = nextState;
  try {
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(nextState));
  } catch {
    // Ignore storage quota errors in restricted browsers.
  }
  emitChange();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);

  const handleStorage = (event: StorageEvent) => {
    if (event.key === DEMO_STORAGE_KEY) {
      cachedClientState = null;
      emitChange();
    }
  };

  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

interface DemoStoreContextValue {
  readonly isDemoMode: true;
  readonly activeRole: DemoRole;
  readonly complaints: readonly Complaint[];
  readonly aiAnalyses: readonly AIAnalysisResult[];
  readonly resolutions: readonly ResolutionEvidence[];
  readonly notifications: readonly DemoNotification[];
  readonly switchDemoRole: (role: DemoRole) => void;
  readonly resetDemoState: () => void;
}

const DemoStoreContext = createContext<DemoStoreContextValue | null>(null);

export function DemoStoreProvider({
  children,
}: {
  readonly children: React.ReactNode;
}) {
  const state = useSyncExternalStore(
    subscribe,
    readClientSnapshot,
    getServerSnapshot
  );

  const switchDemoRole = useCallback((role: DemoRole) => {
    const current = readClientSnapshot();
    writeClientState({
      ...current,
      activeRole: role,
    });
  }, []);

  const resetDemoState = useCallback(() => {
    cachedClientState = DEFAULT_DEMO_STATE;
    try {
      window.localStorage.removeItem(DEMO_STORAGE_KEY);
    } catch {
      // Ignore storage removal errors.
    }
    emitChange();
  }, []);

  const value = useMemo<DemoStoreContextValue>(
    () => ({
      isDemoMode: true,
      activeRole: state.activeRole,
      complaints: state.complaints,
      aiAnalyses: state.aiAnalyses,
      resolutions: state.resolutions,
      notifications: state.notifications,
      switchDemoRole,
      resetDemoState,
    }),
    [state, switchDemoRole, resetDemoState]
  );

  return (
    <DemoStoreContext.Provider value={value}>
      {children}
    </DemoStoreContext.Provider>
  );
}

export function useDemoStore(): DemoStoreContextValue {
  const ctx = useContext(DemoStoreContext);
  if (!ctx) {
    throw new Error("useDemoStore must be used inside DemoStoreProvider");
  }
  return ctx;
}
