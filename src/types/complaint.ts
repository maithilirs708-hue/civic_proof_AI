import type { ComplaintSeverity } from "./ai";
import type { JurisdictionStatus, VerificationStatus } from "./local-context";

export type ComplaintStatus =
  | "Submitted"
  | "Under Review"
  | "Assigned"
  | "In Progress"
  | "Resolved"
  | "Reopened";

export type OfficerPriority = "Routine" | "Standard" | "High" | "Urgent";

export interface TimelineEvent {
  readonly id: string;
  readonly timestamp: string;
  readonly status: ComplaintStatus;
  readonly previousStatus?: ComplaintStatus;
  readonly actorRole: "Citizen" | "Municipal Officer" | "System";
  readonly actorLabel: string;
  readonly actorId?: string | null;
  readonly actorIdentityStatus?: "Verified" | "Unverified";
  readonly summary: string;
}

export interface ComplaintLocation {
  readonly wardNumber: number | null;
  readonly localityReferenceId: string | null;
  readonly localityDisplayLabel: string;
  readonly planningAreaSettlementId: string | null;
  readonly landmarkOrAddress: string;
  readonly address?: string | null;
  readonly coordinates: {
    readonly lat: number;
    readonly lng: number;
  } | null;
  readonly jurisdictionStatus: JurisdictionStatus;
  readonly jurisdictionMessage: string;
  readonly stateId: string | null;
  readonly districtId: string | null;
  readonly municipalityId: string | null;
}

export interface Complaint {
  readonly id: string;
  readonly referenceNumber: string;
  readonly isSyntheticDemo: boolean;
  readonly verificationLabel: VerificationStatus;
  readonly title: string;
  readonly description: string;
  readonly categoryId: string;
  readonly status: ComplaintStatus;
  readonly severity: ComplaintSeverity;
  readonly officerPriority: OfficerPriority | null;
  readonly officerCategoryId: string | null;
  readonly assignedServiceGroup: string | null;
  readonly location: ComplaintLocation;
  readonly photoUrls: readonly string[];
  readonly photoAlts: readonly string[];
  readonly submittedAt: string;
  readonly updatedAt: string;
  readonly slaTargetHours: number;
  readonly slaPolicyStatus: "Configurable demonstration target";
  readonly timeline: readonly TimelineEvent[];
  readonly aiAnalysisId: string | null;
  readonly resolutionEvidenceId: string | null;
  readonly reporterLabel: string;
}

export interface DemoNotification {
  readonly id: string;
  readonly complaintId: string;
  readonly referenceNumber: string;
  readonly title: string;
  readonly message: string;
  readonly createdAt: string;
  readonly read: boolean;
  readonly isSyntheticDemo: boolean;
}
