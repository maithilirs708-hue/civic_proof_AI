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
  readonly officerSummary: string;
  readonly verificationStatus: ResolutionVerificationStatus;
  readonly discrepancies: readonly DiscrepancyFlag[];
  readonly citizenFeedback?: string;
  readonly citizenRespondedAt?: string;
}
