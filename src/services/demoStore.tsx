"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { apiClient } from "@/services/apiClient";
import { useAuth } from "@/services/authContext";
import type {
  AIAnalysisResult,
  Complaint,
  DemoNotification,
  HumanReviewStatus,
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

interface DemoStoreContextValue {
  readonly isDemoMode: boolean;
  readonly activeRole: DemoRole;
  readonly complaints: readonly Complaint[];
  readonly aiAnalyses: readonly AIAnalysisResult[];
  readonly resolutions: readonly ResolutionEvidence[];
  readonly notifications: readonly DemoNotification[];
  readonly storageWarning: string | null;
  readonly isLoading: boolean;
  readonly switchDemoRole: (role: DemoRole) => void;
  readonly createComplaint: (input: CreateComplaintInput) => Promise<Complaint>;
  readonly updateComplaint: (input: UpdateComplaintInput) => Promise<Complaint>;
  readonly updateAnalysisReview: (
    analysisId: string,
    reviewStatus: HumanReviewStatus,
    note?: string,
    officerCategoryOverrideId?: string | null,
    officerSeverityOverride?: import("@/types").AISeveritySuggestion | null
  ) => Promise<AIAnalysisResult | null>;
  readonly submitResolution: (
    input: SubmitResolutionInput
  ) => Promise<ResolutionEvidence>;
  readonly verifyResolution: (
    input: CitizenVerificationInput
  ) => Promise<ResolutionEvidence>;
  readonly markNotificationRead: (id: string) => void;
  readonly markAllNotificationsRead: () => void;
  readonly refreshData: () => void;
}

const DemoStoreContext = createContext<DemoStoreContextValue | null>(null);

export function DemoStoreProvider({
  children,
}: {
  readonly children: React.ReactNode;
}) {
  const { user, isLoading: isAuthLoading, isDemoMode } = useAuth();
  const [selectedDemoRole, setSelectedDemoRole] = useState<DemoRole>("public");
  const activeRole: DemoRole = isDemoMode
    ? selectedDemoRole
    : user?.role === "Officer"
      ? "officer"
      : "citizen";
  const [complaints, setComplaints] = useState<readonly Complaint[]>([]);
  const [aiAnalyses, setAiAnalyses] = useState<readonly AIAnalysisResult[]>([]);
  const [resolutions, setResolutions] = useState<readonly ResolutionEvidence[]>([]);
  const [notifications, setNotifications] = useState<readonly DemoNotification[]>([]);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!isDemoMode && !user) {
      setComplaints([]);
      setAiAnalyses([]);
      setResolutions([]);
      setNotifications([]);
      setStorageWarning(null);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      setStorageWarning(null);
      const complaintList = await apiClient.listComplaints();
      const [analyses, resolutionList, notificationList] = await Promise.all([
        Promise.all(complaintList.map((complaint) => apiClient.getAnalysis(complaint.id))),
        Promise.all(complaintList.map((complaint) => apiClient.getResolution(complaint.id))),
        apiClient.getNotifications(),
      ]);
      setComplaints(complaintList);
      setAiAnalyses(
        analyses.filter(
          (analysis): analysis is AIAnalysisResult => analysis !== null
        )
      );
      setResolutions(
        resolutionList.filter(
          (resolution): resolution is ResolutionEvidence => resolution !== null
        )
      );
      setNotifications(notificationList);
    } catch (error) {
      setStorageWarning(
        error instanceof Error
          ? error.message
          : "Unable to connect to the CivicProof API."
      );
    } finally {
      setIsLoading(false);
    }
  }, [isDemoMode, user]);

  useEffect(() => {
    if (isAuthLoading) return;
    const timer = window.setTimeout(() => {
      void refresh();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [isAuthLoading, refresh]);

  const switchDemoRole = useCallback((role: DemoRole) => {
    if (isDemoMode) setSelectedDemoRole(role);
  }, [isDemoMode]);

  const createComplaint = useCallback(
    async (input: CreateComplaintInput): Promise<Complaint> => {
      const created = await apiClient.createComplaint(input);
      await refresh();
      return created;
    },
    [refresh]
  );

  const updateComplaint = useCallback(
    async (input: UpdateComplaintInput): Promise<Complaint> => {
      const updated = await apiClient.updateComplaint(input.complaintId, input);
      await refresh();
      return updated;
    },
    [refresh]
  );

  const updateAnalysisReview = useCallback(
    async (
      analysisId: string,
      reviewStatus: HumanReviewStatus,
      note?: string,
      officerCategoryOverrideId?: string | null,
      officerSeverityOverride?: import("@/types").AISeveritySuggestion | null
    ): Promise<AIAnalysisResult | null> => {
      const reviewed = await apiClient.reviewAnalysis(analysisId, {
        reviewStatus,
        note,
        officerCategoryOverrideId,
        officerSeverityOverride,
      });
      await refresh();
      return reviewed;
    },
    [refresh]
  );

  const submitResolution = useCallback(
    async (input: SubmitResolutionInput): Promise<ResolutionEvidence> => {
      const evidence = await apiClient.submitResolution(input.complaintId, {
        resolutionPhotoUrl: input.resolutionPhotoUrl,
        resolutionPhotoAlt: input.resolutionPhotoAlt,
        resolutionLocationLabel: input.resolutionLocationLabel,
        resolutionCoordinates: input.resolutionCoordinates,
        officerSummary: input.officerSummary,
      });
      await refresh();
      return evidence;
    },
    [refresh]
  );

  const verifyResolution = useCallback(
    async (
      input: CitizenVerificationInput
    ): Promise<ResolutionEvidence> => {
      const evidence = await apiClient.verifyResolution(
        input.complaintId,
        input.resolutionId,
        {
          action: input.action,
          feedback: input.feedback,
          supportingPhotoUrl: input.supportingPhotoUrl,
        }
      );
      await refresh();
      return evidence;
    },
    [refresh]
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((current) =>
      current.map((item) =>
        item.id === id ? { ...item, read: true } : item
      )
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((current) =>
      current.map((item) => ({ ...item, read: true }))
    );
  }, []);

  const refreshData = useCallback(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo<DemoStoreContextValue>(
    () => ({
      isDemoMode,
      activeRole,
      complaints,
      aiAnalyses,
      resolutions,
      notifications,
      storageWarning,
      isLoading,
      switchDemoRole,
      createComplaint,
      updateComplaint,
      updateAnalysisReview,
      submitResolution,
      verifyResolution,
      markNotificationRead,
      markAllNotificationsRead,
      refreshData,
    }),
    [
      activeRole,
      isDemoMode,
      complaints,
      aiAnalyses,
      resolutions,
      notifications,
      storageWarning,
      isLoading,
      switchDemoRole,
      createComplaint,
      updateComplaint,
      updateAnalysisReview,
      submitResolution,
      verifyResolution,
      markNotificationRead,
      markAllNotificationsRead,
      refreshData,
    ]
  );

  return (
    <DemoStoreContext.Provider value={value}>
      {children}
    </DemoStoreContext.Provider>
  );
}

export function useDemoStore(): DemoStoreContextValue {
  const context = useContext(DemoStoreContext);
  if (!context) {
    throw new Error("useDemoStore must be used within DemoStoreProvider.");
  }
  return context;
}
