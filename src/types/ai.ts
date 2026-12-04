import type { VerificationStatus } from "./local-context";

export type ComplaintSeverity = "Low" | "Moderate" | "High" | "Urgent";

export type HumanReviewStatus =
  | "Pending Officer Review"
  | "Accepted by Officer"
  | "Modified by Officer"
  | "Dismissed by Officer";

export interface AIAnalysisResult {
  readonly id: string;
  readonly complaintId: string;
  readonly isSyntheticDemo: boolean;
  readonly verificationLabel: VerificationStatus;
  readonly disclaimer: string;
  readonly suggestedCategoryId: string;
  readonly suggestedSeverity: ComplaintSeverity;
  readonly priorityExplanation: string;
  readonly extractedInfo: readonly string[];
  readonly evidenceSummary: string;
  readonly confidence: number | null;
  readonly uncertainOrMissingInfo: readonly string[];
  readonly suggestedServiceGroup: string;
  readonly humanReviewStatus: HumanReviewStatus;
  readonly officerReviewNote?: string;
  readonly generatedAt: string;
}
