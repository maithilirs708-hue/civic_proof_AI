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

export interface AnalysisEvidence {
  readonly field: string;
  readonly matchedText: string;
  readonly reason: string;
}

export interface UrgencyDimension {
  readonly id: string;
  readonly label: string;
  readonly status: string;
  readonly evidence: readonly { readonly matchedText: string }[];
}

export interface MissingInformationItem {
  readonly field: string;
  readonly question: string;
  readonly reason: string;
}

export interface RelatedComplaintMatch {
  readonly referenceNumber: string;
  readonly similarityScore: number;
  readonly reason: string;
}

export interface AnalysisExplainability {
  readonly detected: readonly AnalysisEvidence[];
  readonly influentialDetails: readonly AnalysisEvidence[];
  readonly uncertain: readonly string[];
  readonly officerVerification: readonly string[];
}

export interface AIAnalysisResult {
  readonly id: string;
  readonly complaintId: string;
  readonly analysisType?: "rule_based_demo";
  readonly isSyntheticDemo: boolean;
  readonly verificationLabel: VerificationStatus;
  readonly disclaimer: string;
  readonly analysisStatus: AIAnalysisStatus;
  readonly suggestedCategoryId: string | null;
  readonly categoryConfidenceScore: number | null;
  readonly alternativeCategoryId: string | null;
  readonly alternativeCategoryConfidenceScore: number | null;
  readonly categoryExplanation: string;
  readonly suggestedSeverity: AISeveritySuggestion | null;
  readonly severityConfidenceScore: number | null;
  readonly priorityExplanation: string;
  readonly urgencyIndicators: readonly UrgencyDimension[];
  readonly severityDimensions: readonly UrgencyDimension[];
  readonly affectedPeopleMentioned: string | null;
  readonly clarificationQuestions: readonly string[];
  readonly missingInformation: readonly MissingInformationItem[];
  readonly relatedComplaints: readonly RelatedComplaintMatch[];
  readonly explainability: AnalysisExplainability | null;
  readonly extractedInfo: readonly string[];
  readonly evidenceSummary: string;
  readonly confidence: null;
  readonly uncertainOrMissingInfo: readonly string[];
  readonly suggestedServiceGroup: string | null;
  readonly humanReviewStatus: HumanReviewStatus;
  readonly officerCategoryOverrideId: string | null;
  readonly officerSeverityOverride: AISeveritySuggestion | null;
  readonly officerReviewNote?: string;
  readonly officerReviewedAt: string | null;
  readonly generatedAt: string;
}
