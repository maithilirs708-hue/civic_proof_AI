import type { VerificationStatus } from "./local-context";

export type ComplaintSeverity = "Low" | "Moderate" | "High" | "Urgent";
export type AISeveritySuggestion = "Low" | "Medium" | "High" | "Critical";
export type AIAnalysisStatus =
  | "Pending"
  | "Completed"
  | "Failed"
  | "Requires Review";

export type HumanReviewStatus =
  | "Pending Officer Review"
  | "Accepted by Officer"
  | "Modified by Officer"
  | "Dismissed by Officer";

export interface AIAnalysisResult {
  readonly id: string;
  readonly complaintId: string;
  readonly analysisType?: "rule_based_demo";
  readonly isSyntheticDemo: boolean;
  readonly verificationLabel: VerificationStatus;
  readonly disclaimer: string;
  readonly analysisStatus: AIAnalysisStatus;
  readonly suggestedCategoryId: string | null;
  readonly categoryExplanation: string;
  readonly suggestedSeverity: AISeveritySuggestion | null;
  readonly priorityExplanation: string;
  readonly extractedInfo: readonly string[];
  readonly evidenceSummary: string;
  readonly confidence: null;
  readonly uncertainOrMissingInfo: readonly string[];
  readonly suggestedServiceGroup: string | null;
  readonly humanReviewStatus: HumanReviewStatus;
  readonly officerCategoryOverrideId: string | null;
  readonly officerReviewNote?: string;
  readonly officerReviewedAt: string | null;
  readonly generatedAt: string;
}
