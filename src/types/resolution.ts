import type { VerificationStatus } from "./local-context";

export interface ResolutionCoordinates {
  readonly lat: number;
  readonly lng: number;
}

export type ResolutionVerificationStatus =
  | "Awaiting Citizen Verification"
  | "Confirmed by Citizen"
  | "Reopened by Citizen"
  | "Discrepancy Flagged for Human Review";

export interface DiscrepancyFlag {
  readonly id: string;
  readonly field: "Location" | "Timestamp" | "Evidence Clarity" | "Scope";
  readonly summary: string;
  readonly requiresHumanReview: true;
}

export interface OriginalPhotoEvidence {
  readonly url: string;
  readonly altText: string;
  readonly recordedAt: string;
}

export interface PreviousResolutionVersion {
  readonly versionNumber: number;
  readonly resolutionPhotoUrl: string;
  readonly resolutionPhotoAlt: string;
  readonly resolutionLocationLabel: string | null;
  readonly resolutionCoordinates: ResolutionCoordinates | null;
  readonly submittedAt: string;
  readonly officerSummary: string;
  readonly verificationStatus: ResolutionVerificationStatus;
  readonly citizenFeedback?: string;
  readonly citizenRespondedAt?: string;
}

export interface ResolutionAuditEvent {
  readonly id: string;
  readonly action:
    | "ResolutionSubmitted"
    | "ResolutionResubmitted"
    | "CitizenConfirmed"
    | "CitizenDisputed";
  readonly timestamp: string;
  readonly actorRole: "Municipal Officer" | "Citizen";
  readonly actorLabel: string;
  readonly actorId: string | null;
  readonly actorIdentityStatus: "Verified" | "Unverified";
  readonly summary: string;
  readonly versionNumber: number;
  readonly supportingPhotoUrl?: string;
}

export interface ResolutionEvidence {
  readonly id: string;
  readonly complaintId: string;
  readonly isSyntheticDemo: boolean;
  readonly verificationLabel: VerificationStatus;
  readonly originalPhotoUrl: string;
  readonly originalPhotoAlt: string;
  readonly resolutionPhotoUrl: string;
  readonly resolutionPhotoAlt: string;
  readonly originalLocationLabel: string;
  readonly resolutionLocationLabel: string | null;
  readonly resolutionCoordinates: ResolutionCoordinates | null;
  readonly submittedAt: string;
  readonly currentVersion: number;
  readonly originalPhotos: readonly OriginalPhotoEvidence[];
  readonly previousVersions: readonly PreviousResolutionVersion[];
  readonly auditHistory: readonly ResolutionAuditEvent[];
  readonly officerSummary: string;
  readonly verificationStatus: ResolutionVerificationStatus;
  readonly discrepancies: readonly DiscrepancyFlag[];
  readonly citizenFeedback?: string;
  readonly citizenRespondedAt?: string;
}
