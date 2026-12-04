"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import {
  CIVIC_SERVICE_CATEGORIES,
  FUNCTIONAL_SERVICE_GROUPS,
  getCategoryById,
} from "@/data/moodabidri";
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
import { evaluateResolutionEvidence } from "@/services/resolutionIntegrityService";
import { validateImageDataUrl } from "@/lib/validation";
import type {
  AIAnalysisResult,
  Complaint,
  ComplaintStatus,
  DemoNotification,
  HumanReviewStatus,
  OfficerPriority,
  ResolutionEvidence,
} from "@/types";
import type {
  CitizenVerificationInput,
  CreateComplaintInput,
  DemoRole,
  SubmitResolutionInput,
  UpdateComplaintInput,
} from "./contracts";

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
let cachedStorageWarning: string | null = null;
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
  const complaints = persistedState.complaints.map((complaint) => {
    const storedComplaint = complaint as Complaint & {
      readonly officerPriority?: unknown;
      readonly officerCategoryId?: unknown;
    };
    const officerPriority = [
      "Routine",
      "Standard",
      "High",
      "Urgent",
    ].includes(storedComplaint.officerPriority as string)
      ? (storedComplaint.officerPriority as OfficerPriority)
      : null;
    const officerCategoryId =
      typeof storedComplaint.officerCategoryId === "string" &&
      CIVIC_SERVICE_CATEGORIES.some(
        (category) => category.id === storedComplaint.officerCategoryId
      )
        ? storedComplaint.officerCategoryId
        : null;
    return { ...complaint, officerPriority, officerCategoryId };
  });

  const analyses = persistedState.aiAnalyses.map((analysis) => {
    const storedAnalysis = analysis as unknown as {
      readonly analysisStatus?: unknown;
      readonly categoryExplanation?: unknown;
      readonly suggestedSeverity?: unknown;
      readonly officerCategoryOverrideId?: unknown;
      readonly officerReviewedAt?: unknown;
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
      return {
        ...analysis,
        officerCategoryOverrideId:
          typeof storedAnalysis.officerCategoryOverrideId === "string" &&
          CIVIC_SERVICE_CATEGORIES.some(
            (category) =>
              category.id === storedAnalysis.officerCategoryOverrideId
          )
            ? storedAnalysis.officerCategoryOverrideId
            : null,
        officerReviewedAt:
          typeof storedAnalysis.officerReviewedAt === "string"
            ? storedAnalysis.officerReviewedAt
            : null,
      };
    }

    const complaint = complaints.find(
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
      officerCategoryOverrideId: null,
      officerReviewedAt: null,
    };
  });
  const analyzedComplaintIds = new Set(
    analyses.map((analysis) => analysis.complaintId)
  );
  const missingAnalyses = complaints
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
    complaints: complaints.map((complaint) => {
      const analysisId = analysisIdByComplaintId.get(complaint.id);
      return analysisId && complaint.aiAnalysisId !== analysisId
        ? { ...complaint, aiAnalysisId: analysisId }
        : complaint;
    }),
    aiAnalyses: completeAnalyses,
    resolutions: persistedState.resolutions.map((resolution) => ({
      ...resolution,
      resolutionCoordinates: resolution.resolutionCoordinates ?? null,
    })),
  };
}

function readClientSnapshot(): PersistedDemoState {
  if (cachedClientState) {
    return cachedClientState;
  }

  let raw: string | null = null;
  let storageReadFailed = false;
  try {
    raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
  } catch {
    storageReadFailed = true;
    cachedStorageWarning =
      "Browser storage is unavailable. Changes may not survive a page refresh.";
  }

  if (raw !== null) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      cachedStorageWarning =
        "Saved demo data could not be read. Reset demo data to restore the synthetic starting records.";
      cachedClientState = DEFAULT_DEMO_STATE;
      return cachedClientState;
    }

    if (isValidPersistedState(parsed)) {
      cachedStorageWarning = null;
      cachedClientState = migratePersistedState(parsed);
      return cachedClientState;
    }

    cachedStorageWarning =
      "Saved demo data has an unsupported shape. Reset demo data to restore the synthetic starting records.";
  } else if (!storageReadFailed) {
    cachedStorageWarning = null;
  }

  cachedClientState = DEFAULT_DEMO_STATE;
  return cachedClientState;
}

function readStorageWarning(): string | null {
  if (!cachedClientState) {
    readClientSnapshot();
  }
  return cachedStorageWarning;
}

function getServerSnapshot(): PersistedDemoState {
  return DEFAULT_DEMO_STATE;
}

function getServerStorageWarning(): null {
  return null;
}

function emitChange(): void {
  listeners.forEach((listener) => listener());
}

function writeClientState(nextState: PersistedDemoState): void {
  try {
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(nextState));
    cachedStorageWarning = null;
  } catch {
    cachedStorageWarning =
      "This change is available in the current tab, but browser storage could not save it for a refresh.";
  }
  cachedClientState = nextState;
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

function getNextTimelineEventId(complaint: Complaint): string {
  return `evt-${complaint.id}-${complaint.timeline.length + 1}`;
}

function isOfficerPriority(value: unknown): value is OfficerPriority {
  return (
    value === "Routine" ||
    value === "Standard" ||
    value === "High" ||
    value === "Urgent"
  );
}

function isOfficerCategoryId(value: unknown): value is string {
  return (
    value === null ||
    (typeof value === "string" &&
      CIVIC_SERVICE_CATEGORIES.some((category) => category.id === value))
  );
}

function requiresJurisdictionVerification(complaint: Complaint): boolean {
  return (
    complaint.location.jurisdictionStatus !==
    "Moodabidri TMC (Historical Ward Reference)"
  );
}

function getOfficerStatusOptions(
  complaint: Complaint
): readonly ComplaintStatus[] {
  switch (complaint.status) {
    case "Submitted":
      return ["Under Review"];
    case "Under Review":
      return requiresJurisdictionVerification(complaint) ? [] : ["Assigned"];
    case "Assigned":
    case "Reopened":
      return requiresJurisdictionVerification(complaint) ? [] : ["In Progress"];
    case "In Progress":
    case "Resolved":
      return [];
  }
}

function createDemoNotification(
  complaint: Complaint,
  title: string,
  message: string,
  createdAt: string,
  suffix: string
): DemoNotification {
  return {
    id: `notif-${complaint.id}-${suffix}`,
    complaintId: complaint.id,
    referenceNumber: complaint.referenceNumber,
    title,
    message,
    createdAt,
    read: false,
    isSyntheticDemo: true,
  };
}

interface DemoStoreContextValue {
  readonly isDemoMode: true;
  readonly activeRole: DemoRole;
  readonly complaints: readonly Complaint[];
  readonly aiAnalyses: readonly AIAnalysisResult[];
  readonly resolutions: readonly ResolutionEvidence[];
  readonly notifications: readonly DemoNotification[];
  readonly storageWarning: string | null;
  readonly switchDemoRole: (role: DemoRole) => void;
  readonly createComplaint: (input: CreateComplaintInput) => Promise<Complaint>;
  readonly updateComplaint: (
    input: UpdateComplaintInput
  ) => Promise<Complaint>;
  readonly updateAnalysisReview: (
    analysisId: string,
    reviewStatus: HumanReviewStatus,
    note?: string,
    officerCategoryOverrideId?: string | null
  ) => Promise<AIAnalysisResult | null>;
  readonly submitResolution: (
    input: SubmitResolutionInput
  ) => Promise<ResolutionEvidence>;
  readonly verifyResolution: (
    input: CitizenVerificationInput
  ) => Promise<ResolutionEvidence>;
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
  const storageWarning = useSyncExternalStore(
    subscribe,
    readStorageWarning,
    getServerStorageWarning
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
        officerPriority: null,
        officerCategoryId: null,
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

  const updateComplaint = useCallback(
    async (input: UpdateComplaintInput): Promise<Complaint> => {
      const current = readClientSnapshot();
      const complaint = current.complaints.find(
        (item) => item.id === input.complaintId
      );
      if (!complaint) {
        throw new Error("The complaint is not present in the demo store.");
      }

      const nextStatus = input.status ?? complaint.status;
      const statusChanged = nextStatus !== complaint.status;
      if (
        statusChanged &&
        !getOfficerStatusOptions(complaint).includes(nextStatus)
      ) {
        throw new Error(
          `The demo workflow does not allow moving a complaint from ${complaint.status} to ${nextStatus}.`
        );
      }

      const nextServiceGroup =
        input.assignedServiceGroup === undefined
          ? complaint.assignedServiceGroup
          : input.assignedServiceGroup;
      const jurisdictionNeedsReview =
        requiresJurisdictionVerification(complaint);
      if (
        jurisdictionNeedsReview &&
        nextServiceGroup !== null &&
        nextServiceGroup !== complaint.assignedServiceGroup
      ) {
        throw new Error(
          "A functional service group cannot be assigned until this complaint's jurisdiction is verified."
        );
      }
      if (
        jurisdictionNeedsReview &&
        statusChanged &&
        (nextStatus === "Assigned" || nextStatus === "In Progress")
      ) {
        throw new Error(
          "This complaint cannot be assigned or worked as a TMC case until its jurisdiction is verified."
        );
      }
      if (
        nextServiceGroup !== null &&
        !FUNCTIONAL_SERVICE_GROUPS.includes(nextServiceGroup)
      ) {
        throw new Error("Select a configured functional service group.");
      }
      if (nextStatus === "Assigned" && !nextServiceGroup) {
        throw new Error(
          "Assign a functional service group before moving the complaint to Assigned."
        );
      }

      const nextOfficerPriority =
        input.officerPriority === undefined
          ? complaint.officerPriority
          : input.officerPriority;
      if (
        nextOfficerPriority !== null &&
        !isOfficerPriority(nextOfficerPriority)
      ) {
        throw new Error("Select a valid officer operational priority.");
      }

      const nextOfficerCategoryId =
        input.officerCategoryId === undefined
          ? complaint.officerCategoryId
          : input.officerCategoryId;
      if (!isOfficerCategoryId(nextOfficerCategoryId)) {
        throw new Error("Select a configured civic service category.");
      }

      const note = input.note?.trim();
      if (input.note !== undefined && !note) {
        throw new Error("Enter a non-empty officer update note.");
      }
      if (note && note.length > 500) {
        throw new Error("Officer update notes must be 500 characters or fewer.");
      }

      const assignmentChanged =
        nextServiceGroup !== complaint.assignedServiceGroup;
      const priorityChanged =
        nextOfficerPriority !== complaint.officerPriority;
      const categoryChanged =
        nextOfficerCategoryId !== complaint.officerCategoryId;
      if (!statusChanged && !assignmentChanged && !priorityChanged && !categoryChanged && !note) {
        throw new Error("Make a change or add an update note before saving.");
      }

      const now = new Date().toISOString();
      const changeLabels = [
        statusChanged ? `status to ${nextStatus}` : null,
        assignmentChanged ? "service group assignment" : null,
        priorityChanged ? "officer operational priority" : null,
        categoryChanged ? "officer-assessed category" : null,
      ].filter((label): label is string => label !== null);
      const summary =
        note ??
        `Demo officer updated ${changeLabels.join(" and ") || "the complaint record"}.`;
      const updatedComplaint: Complaint = {
        ...complaint,
        status: nextStatus,
        assignedServiceGroup: nextServiceGroup,
        officerPriority: nextOfficerPriority,
        officerCategoryId: nextOfficerCategoryId,
        updatedAt: now,
        timeline: [
          ...complaint.timeline,
          {
            id: getNextTimelineEventId(complaint),
            timestamp: now,
            status: nextStatus,
            actorRole: "Municipal Officer",
            actorLabel: "Demo Officer",
            summary,
          },
        ],
      };
      const notification = createDemoNotification(
        updatedComplaint,
        "Officer demo update recorded",
        `${updatedComplaint.referenceNumber}: ${summary}`,
        now,
        `officer-${updatedComplaint.timeline.length}`
      );

      writeClientState({
        ...current,
        complaints: current.complaints.map((item) =>
          item.id === updatedComplaint.id ? updatedComplaint : item
        ),
        notifications: [notification, ...current.notifications],
      });
      return updatedComplaint;
    },
    []
  );

  const updateAnalysisReview = useCallback(
    async (
      analysisId: string,
      reviewStatus: HumanReviewStatus,
      note?: string,
      officerCategoryOverrideId?: string | null
    ): Promise<AIAnalysisResult | null> => {
      const current = readClientSnapshot();
      const analysis = current.aiAnalyses.find(
        (item) => item.id === analysisId
      );
      if (!analysis) return null;

      const trimmedNote = note?.trim();
      if (note !== undefined && !trimmedNote) {
        throw new Error("Enter a non-empty note or leave the note blank.");
      }
      if (trimmedNote && trimmedNote.length > 500) {
        throw new Error("Review notes must be 500 characters or fewer.");
      }

      let reviewedCategoryId: string | null = null;
      if (reviewStatus === "Accepted by Officer") {
        reviewedCategoryId =
          officerCategoryOverrideId ?? analysis.suggestedCategoryId;
        if (!reviewedCategoryId || !isOfficerCategoryId(reviewedCategoryId)) {
          throw new Error(
            "There is no valid suggested category to accept. Choose Modified or Dismissed instead."
          );
        }
      } else if (reviewStatus === "Modified by Officer") {
        reviewedCategoryId =
          officerCategoryOverrideId ?? analysis.officerCategoryOverrideId;
        if (
          !reviewedCategoryId ||
          !isOfficerCategoryId(reviewedCategoryId)
        ) {
          throw new Error(
            "Choose a civic service category for the officer's modified assessment."
          );
        }
        if (!trimmedNote || trimmedNote.length < 8) {
          throw new Error(
            "Add a short explanation of at least 8 characters for a modified assessment."
          );
        }
      } else if (reviewStatus === "Dismissed by Officer") {
        if (!trimmedNote || trimmedNote.length < 8) {
          throw new Error(
            "Add a short explanation of at least 8 characters when dismissing a suggestion."
          );
        }
      } else if (officerCategoryOverrideId !== undefined) {
        reviewedCategoryId = officerCategoryOverrideId;
      }

      const now = new Date().toISOString();
      const reviewedAnalysis: AIAnalysisResult = {
        ...analysis,
        humanReviewStatus: reviewStatus,
        officerCategoryOverrideId: reviewedCategoryId,
        officerReviewNote: trimmedNote || undefined,
        officerReviewedAt:
          reviewStatus === "Pending Officer Review" ? null : now,
      };
      const complaint = current.complaints.find(
        (item) => item.id === analysis.complaintId
      );
      if (!complaint) return null;

      const reviewLabel = reviewStatus.replace(" by Officer", "").toLowerCase();
      const summary =
        trimmedNote ??
        `Demo officer ${reviewLabel} the advisory category suggestion.`;
      const updatedComplaint: Complaint = {
        ...complaint,
        updatedAt: now,
        timeline: [
          ...complaint.timeline,
          {
            id: getNextTimelineEventId(complaint),
            timestamp: now,
            status: complaint.status,
            actorRole: "Municipal Officer",
            actorLabel: "Demo Officer",
            summary,
          },
        ],
      };
      const notification = createDemoNotification(
        updatedComplaint,
        "Advisory analysis reviewed",
        `${updatedComplaint.referenceNumber}: ${summary}`,
        now,
        `review-${updatedComplaint.timeline.length}`
      );

      writeClientState({
        ...current,
        complaints: current.complaints.map((item) =>
          item.id === updatedComplaint.id ? updatedComplaint : item
        ),
        aiAnalyses: current.aiAnalyses.map((item) =>
          item.id === reviewedAnalysis.id ? reviewedAnalysis : item
        ),
        notifications: [notification, ...current.notifications],
      });
      return reviewedAnalysis;
    },
    []
  );

  const submitResolution = useCallback(
    async (input: SubmitResolutionInput): Promise<ResolutionEvidence> => {
      const current = readClientSnapshot();
      const complaint = current.complaints.find(
        (item) => item.id === input.complaintId
      );
      if (!complaint) {
        throw new Error("The complaint is not present in the demo store.");
      }
      if (
        complaint.status !== "In Progress" &&
        complaint.status !== "Reopened"
      ) {
        throw new Error(
          "Move the complaint to In Progress before submitting resolution evidence."
        );
      }

      const photoError = validateImageDataUrl(input.resolutionPhotoUrl);
      if (photoError) throw new Error(photoError);

      const officerSummary = input.officerSummary.trim();
      if (officerSummary.length < 20) {
        throw new Error(
          "Add at least 20 characters describing the resolution work."
        );
      }
      if (officerSummary.length > 500) {
        throw new Error("Resolution summaries must be 500 characters or fewer.");
      }
      const resolutionPhotoAlt = input.resolutionPhotoAlt.trim();
      if (!resolutionPhotoAlt || resolutionPhotoAlt.length > 200) {
        throw new Error("Add a concise image description of 1 to 200 characters.");
      }

      const resolutionLocationLabel =
        input.resolutionLocationLabel?.trim() || null;
      if (resolutionLocationLabel && resolutionLocationLabel.length > 200) {
        throw new Error("Resolution location labels must be 200 characters or fewer.");
      }
      const resolutionCoordinates = input.resolutionCoordinates ?? null;
      if (
        resolutionCoordinates &&
        (!Number.isFinite(resolutionCoordinates.lat) ||
          !Number.isFinite(resolutionCoordinates.lng) ||
          Math.abs(resolutionCoordinates.lat) > 90 ||
          Math.abs(resolutionCoordinates.lng) > 180)
      ) {
        throw new Error("Choose a valid map location for the resolution.");
      }

      const now = new Date().toISOString();
      const sequence =
        current.resolutions.reduce((max, resolution) => {
          const match = /(\d+)$/.exec(resolution.id);
          const value = match ? Number.parseInt(match[1], 10) : 0;
          return Number.isFinite(value) && value > max ? value : max;
        }, 0) + 1;
      const resolutionDraft: ResolutionEvidence = {
        id: `res-demo-${sequence}`,
        complaintId: complaint.id,
        isSyntheticDemo: true,
        verificationLabel: "Synthetic demonstration data",
        originalPhotoUrl: complaint.photoUrls[0] ?? "",
        originalPhotoAlt:
          complaint.photoAlts[0] ?? "No original complaint photo supplied",
        resolutionPhotoUrl: input.resolutionPhotoUrl,
        resolutionPhotoAlt,
        originalLocationLabel:
          complaint.location.landmarkOrAddress ||
          complaint.location.localityDisplayLabel,
        resolutionLocationLabel,
        resolutionCoordinates,
        submittedAt: now,
        officerSummary,
        verificationStatus: "Awaiting Citizen Verification",
        discrepancies: [],
      };
      const discrepancies = evaluateResolutionEvidence(
        complaint,
        input,
        now
      );
      const resolution: ResolutionEvidence = {
        ...resolutionDraft,
        discrepancies,
        verificationStatus:
          discrepancies.length > 0
            ? "Discrepancy Flagged for Human Review"
            : "Awaiting Citizen Verification",
      };
      const updatedComplaint: Complaint = {
        ...complaint,
        status: "Resolved",
        resolutionEvidenceId: resolution.id,
        updatedAt: now,
        timeline: [
          ...complaint.timeline,
          {
            id: getNextTimelineEventId(complaint),
            timestamp: now,
            status: "Resolved",
            actorRole: "Municipal Officer",
            actorLabel: "Demo Officer",
            summary:
              "Synthetic resolution evidence submitted; awaiting citizen verification and any required human review.",
          },
        ],
      };
      const notification = createDemoNotification(
        updatedComplaint,
        "Resolution evidence ready for review",
        `${updatedComplaint.referenceNumber} has synthetic demo resolution evidence to review.`,
        now,
        `resolution-${sequence}`
      );

      writeClientState({
        ...current,
        complaints: current.complaints.map((item) =>
          item.id === updatedComplaint.id ? updatedComplaint : item
        ),
        resolutions: [...current.resolutions, resolution],
        notifications: [notification, ...current.notifications],
      });
      return resolution;
    },
    []
  );

  const verifyResolution = useCallback(
    async (
      input: CitizenVerificationInput
    ): Promise<ResolutionEvidence> => {
      const current = readClientSnapshot();
      const complaint = current.complaints.find(
        (item) => item.id === input.complaintId
      );
      const resolution = current.resolutions.find(
        (item) =>
          item.id === input.resolutionId &&
          item.complaintId === input.complaintId
      );
      if (!complaint || !resolution) {
        throw new Error(
          "The complaint or resolution evidence is not present in the demo store."
        );
      }
      if (complaint.status !== "Resolved") {
        throw new Error(
          "Only the current resolved complaint can be verified or reopened."
        );
      }
      if (complaint.resolutionEvidenceId !== resolution.id) {
        throw new Error(
          "Only the latest resolution evidence can receive a citizen response."
        );
      }
      if (
        resolution.verificationStatus !== "Awaiting Citizen Verification" &&
        resolution.verificationStatus !==
          "Discrepancy Flagged for Human Review"
      ) {
        throw new Error("This resolution has already received a citizen response.");
      }

      const feedback = input.feedback?.trim();
      if (input.action === "reopen" && (!feedback || feedback.length < 8)) {
        throw new Error(
          "Explain why the complaint should be reopened (at least 8 characters)."
        );
      }
      if (feedback && feedback.length > 500) {
        throw new Error("Citizen feedback must be 500 characters or fewer.");
      }

      const now = new Date().toISOString();
      const verificationStatus =
        input.action === "confirm"
          ? "Confirmed by Citizen"
          : "Reopened by Citizen";
      const updatedResolution: ResolutionEvidence = {
        ...resolution,
        verificationStatus,
        citizenFeedback: feedback,
        citizenRespondedAt: now,
      };
      const nextComplaintStatus =
        input.action === "confirm" ? "Resolved" : "Reopened";
      const summary =
        input.action === "confirm"
          ? "Citizen confirmed the submitted resolution evidence."
          : `Citizen requested that the complaint be reopened: ${feedback}`;
      const updatedComplaint: Complaint = {
        ...complaint,
        status: nextComplaintStatus,
        updatedAt: now,
        timeline: [
          ...complaint.timeline,
          {
            id: getNextTimelineEventId(complaint),
            timestamp: now,
            status: nextComplaintStatus,
            actorRole: "Citizen",
            actorLabel: "Demo Citizen",
            summary,
          },
        ],
      };
      const notification = createDemoNotification(
        updatedComplaint,
        input.action === "confirm"
          ? "Resolution confirmed"
          : "Complaint reopened for follow-up",
        `${updatedComplaint.referenceNumber}: ${summary}`,
        now,
        `citizen-verification-${updatedComplaint.timeline.length}`
      );

      writeClientState({
        ...current,
        complaints: current.complaints.map((item) =>
          item.id === updatedComplaint.id ? updatedComplaint : item
        ),
        resolutions: current.resolutions.map((item) =>
          item.id === updatedResolution.id ? updatedResolution : item
        ),
        notifications: [notification, ...current.notifications],
      });
      return updatedResolution;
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
      cachedStorageWarning = null;
    } catch {
      cachedStorageWarning =
        "The synthetic records were restored in this tab, but browser storage could not be cleared.";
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
      storageWarning,
      switchDemoRole,
      createComplaint,
      updateComplaint,
      updateAnalysisReview,
      submitResolution,
      verifyResolution,
      markNotificationRead,
      markAllNotificationsRead,
      resetDemoState,
    }),
    [
      state,
      storageWarning,
      switchDemoRole,
      createComplaint,
      updateComplaint,
      updateAnalysisReview,
      submitResolution,
      verifyResolution,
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
