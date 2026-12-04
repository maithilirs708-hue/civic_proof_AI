"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import { getCategoryById } from "@/data/moodabidri";
import {
  SYNTHETIC_DEMO_COMPLAINTS,
  SYNTHETIC_DEMO_NOTIFICATIONS,
  SYNTHETIC_DEMO_RESOLUTIONS,
} from "@/data/mock/seedComplaints";
import {
  createDemoAnalysisResult,
  createFailedDemoAnalysis,
  demoAnalysisService,
} from "@/services/demoAnalysisService";
import type {
  AIAnalysisResult,
  Complaint,
  DemoNotification,
  ResolutionEvidence,
} from "@/types";
import type { CreateComplaintInput, DemoRole } from "./contracts";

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
  aiAnalyses: SYNTHETIC_DEMO_COMPLAINTS.map(createDemoAnalysisResult),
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

function migratePersistedState(
  persistedState: PersistedDemoState
): PersistedDemoState {
  const analyses = persistedState.aiAnalyses.map((analysis) => {
    const storedAnalysis = analysis as unknown as {
      readonly analysisStatus?: unknown;
      readonly categoryExplanation?: unknown;
      readonly suggestedSeverity?: unknown;
    };
    if (
      [
        "Pending",
        "Completed",
        "Failed",
        "Requires Review",
      ].includes(storedAnalysis.analysisStatus as string) &&
      typeof storedAnalysis.categoryExplanation === "string" &&
      [
        "Low",
        "Medium",
        "High",
        "Critical",
        null,
      ].includes(storedAnalysis.suggestedSeverity as string | null)
    ) {
      return analysis;
    }

    const complaint = persistedState.complaints.find(
      (item) => item.id === analysis.complaintId
    );
    if (!complaint) {
      return analysis;
    }

    const regenerated = createDemoAnalysisResult({
      ...complaint,
      aiAnalysisId: analysis.id,
    });
    return {
      ...regenerated,
      humanReviewStatus: analysis.humanReviewStatus,
      officerReviewNote: analysis.officerReviewNote,
    };
  });
  const analyzedComplaintIds = new Set(
    analyses.map((analysis) => analysis.complaintId)
  );
  const missingAnalyses = persistedState.complaints
    .filter((complaint) => !analyzedComplaintIds.has(complaint.id))
    .map(createDemoAnalysisResult);
  const completeAnalyses = [...analyses, ...missingAnalyses];
  const analysisIdByComplaintId = new Map(
    completeAnalyses.map((analysis) => [
      analysis.complaintId,
      analysis.id,
    ])
  );

  return {
    ...persistedState,
    complaints: persistedState.complaints.map((complaint) => {
      const analysisId = analysisIdByComplaintId.get(complaint.id);
      return analysisId && complaint.aiAnalysisId !== analysisId
        ? { ...complaint, aiAnalysisId: analysisId }
        : complaint;
    }),
    aiAnalyses: completeAnalyses,
  };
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
        cachedClientState = migratePersistedState(parsed);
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

function getNextSequenceNumber(complaints: readonly Complaint[]): number {
  const maxExisting = complaints.reduce((max, item) => {
    const match = /(\d+)$/.exec(item.referenceNumber);
    const num = match ? Number.parseInt(match[1], 10) : 100;
    return Number.isFinite(num) && num > max ? num : max;
  }, 103);
  return maxExisting + 1;
}

interface DemoStoreContextValue {
  readonly isDemoMode: true;
  readonly activeRole: DemoRole;
  readonly complaints: readonly Complaint[];
  readonly aiAnalyses: readonly AIAnalysisResult[];
  readonly resolutions: readonly ResolutionEvidence[];
  readonly notifications: readonly DemoNotification[];
  readonly switchDemoRole: (role: DemoRole) => void;
  readonly createComplaint: (input: CreateComplaintInput) => Promise<Complaint>;
  readonly markNotificationRead: (id: string) => void;
  readonly markAllNotificationsRead: () => void;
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

  const createComplaint = useCallback(
    async (input: CreateComplaintInput): Promise<Complaint> => {
      const current = readClientSnapshot();
      const seq = getNextSequenceNumber(current.complaints);
      const paddedSeq = String(seq).padStart(4, "0");
      const nowIso = new Date().toISOString();
      const category = getCategoryById(input.categoryId);
      const id = `cmp-demo-${seq}`;
      const referenceNumber = `DEMO-MDB-2026-${paddedSeq}`;

      const complaintDraft: Complaint = {
        id,
        referenceNumber,
        isSyntheticDemo: true,
        verificationLabel: "Synthetic demonstration data",
        title: input.title.trim(),
        description: input.description.trim(),
        categoryId: input.categoryId,
        status: "Submitted",
        severity: input.severity ?? "Moderate",
        assignedServiceGroup: null,
        location: input.location,
        photoUrls: input.photoUrls ?? [],
        photoAlts: input.photoAlts ?? [],
        submittedAt: nowIso,
        updatedAt: nowIso,
        slaTargetHours: category?.demoSlaTargetHours ?? 72,
        slaPolicyStatus: "Configurable demonstration target",
        timeline: [
          {
            id: `evt-${seq}-1`,
            timestamp: nowIso,
            status: "Submitted",
            actorRole: "Citizen",
            actorLabel: input.reporterLabel ?? "Demo Citizen",
            summary:
              input.location.jurisdictionStatus ===
                "Jurisdiction verification required" ||
              input.location.jurisdictionStatus ===
                "Local Planning Area (Outside Verified TMC Boundary)"
                ? "Submitted synthetic demo complaint; flagged for jurisdiction verification before assignment."
                : "Submitted synthetic demonstration complaint.",
          },
        ],
        aiAnalysisId: null,
        resolutionEvidenceId: null,
        reporterLabel: input.reporterLabel ?? "Demo Citizen",
      };

      let analysis: AIAnalysisResult;
      try {
        analysis = await demoAnalysisService.analyzeComplaint(complaintDraft);
      } catch {
        analysis = createFailedDemoAnalysis(complaintDraft);
      }

      const newComplaint: Complaint = {
        ...complaintDraft,
        aiAnalysisId: analysis.id,
      };

      const newNotification: DemoNotification = {
        id: `notif-demo-${seq}`,
        complaintId: id,
        referenceNumber,
        title: "Complaint recorded in demonstration store",
        message: `${referenceNumber} (${input.location.localityDisplayLabel}) is now visible on your dashboard.`,
        createdAt: nowIso,
        read: false,
        isSyntheticDemo: true,
      };

      writeClientState({
        ...current,
        complaints: [newComplaint, ...current.complaints],
        aiAnalyses: [analysis, ...current.aiAnalyses],
        notifications: [newNotification, ...current.notifications],
      });

      return newComplaint;
    },
    []
  );

  const markNotificationRead = useCallback((id: string) => {
    const current = readClientSnapshot();
    writeClientState({
      ...current,
      notifications: current.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    });
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    const current = readClientSnapshot();
    writeClientState({
      ...current,
      notifications: current.notifications.map((n) => ({ ...n, read: true })),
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
      createComplaint,
      markNotificationRead,
      markAllNotificationsRead,
      resetDemoState,
    }),
    [
      state,
      switchDemoRole,
      createComplaint,
      markNotificationRead,
      markAllNotificationsRead,
      resetDemoState,
    ]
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
