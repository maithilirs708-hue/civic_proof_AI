import type {
  AIAnalysisResult,
  Complaint,
  ComplaintLocation,
  ComplaintSeverity,
  ComplaintStatus,
  DemoNotification,
  HumanReviewStatus,
  OfficerPriority,
  ResolutionCoordinates,
  ResolutionEvidence,
} from "@/types";

export type DemoRole = "public" | "citizen" | "officer";

export interface CreateComplaintInput {
  readonly title: string;
  readonly description: string;
  readonly categoryId: string;
  readonly severity?: ComplaintSeverity;
  readonly location: ComplaintLocation;
  readonly photoUrls?: readonly string[];
  readonly photoAlts?: readonly string[];
  readonly reporterLabel?: string;
}

export interface UpdateComplaintInput {
  readonly complaintId: string;
  readonly status?: ComplaintStatus;
  readonly assignedServiceGroup?: string | null;
  readonly officerPriority?: OfficerPriority | null;
  readonly officerCategoryId?: string | null;
  readonly jurisdictionStatus?: string | null;
  readonly jurisdictionMessage?: string | null;
  readonly note?: string;
}

export interface SubmitResolutionInput {
  readonly complaintId: string;
  readonly resolutionPhotoUrl: string;
  readonly resolutionPhotoAlt: string;
  readonly resolutionLocationLabel: string | null;
  readonly resolutionCoordinates?: ResolutionCoordinates | null;
  readonly officerSummary: string;
}

export interface CitizenVerificationInput {
  readonly complaintId: string;
  readonly resolutionId: string;
  readonly action: "confirm" | "reopen";
  readonly feedback?: string;
  readonly supportingPhotoUrl?: string;
}

export interface ComplaintServiceContract {
  listComplaints(): Promise<readonly Complaint[]>;
  getComplaintById(id: string): Promise<Complaint | null>;
  createComplaint(input: CreateComplaintInput): Promise<Complaint>;
  updateComplaint(input: UpdateComplaintInput): Promise<Complaint>;
  getAnalysisForComplaint(complaintId: string): Promise<AIAnalysisResult | null>;
  updateAnalysisReview(
    analysisId: string,
    reviewStatus: HumanReviewStatus,
    note?: string,
    officerCategoryOverrideId?: string | null,
    officerSeverityOverride?: import("@/types").AISeveritySuggestion | null
  ): Promise<AIAnalysisResult | null>;
  getResolutionForComplaint(
    complaintId: string
  ): Promise<ResolutionEvidence | null>;
  submitResolution(input: SubmitResolutionInput): Promise<ResolutionEvidence>;
  verifyResolution(input: CitizenVerificationInput): Promise<ResolutionEvidence>;
  listNotifications(): Promise<readonly DemoNotification[]>;
}
