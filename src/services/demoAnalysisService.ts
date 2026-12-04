import { getCategoryById } from "@/data/moodabidri";
import type {
  AIAnalysisResult,
  AISeveritySuggestion,
  Complaint,
} from "@/types";
import type { ComplaintAnalysisService } from "./contracts";

const DEMO_ANALYSIS_DISCLAIMER =
  "Rule-based AI-analysis simulation for demonstration only. No live AI model or API was called. Suggestions are advisory and may be wrong; a municipal officer must review them.";

const CATEGORY_KEYWORDS: Readonly<Record<string, readonly string[]>> = {
  "cat-roads-footpaths": [
    "pothole",
    "road",
    "footpath",
    "sidewalk",
    "pavement",
    "kerb",
    "walkway",
  ],
  "cat-drainage-stormwater": [
    "drain",
    "stormwater",
    "culvert",
    "waterlogging",
    "waterlogged",
    "overflow",
    "silt",
  ],
  "cat-solid-waste": [
    "garbage",
    "waste",
    "litter",
    "rubbish",
    "public bin",
    "dumping",
    "collection",
  ],
  "cat-water-supply": [
    "water supply",
    "pipeline",
    "pipe leak",
    "water leak",
    "public tap",
    "low pressure",
  ],
  "cat-street-lighting": [
    "streetlight",
    "street light",
    "street lamp",
    "pole lamp",
    "unlit",
    "lighting",
  ],
  "cat-public-sanitation": [
    "public toilet",
    "sewage",
    "wastewater",
    "sanitation",
    "hygiene",
  ],
  "cat-parks-public-spaces": [
    "park",
    "public ground",
    "public space",
    "bench",
    "overgrown",
    "playground",
  ],
  "cat-public-infrastructure": [
    "bus shelter",
    "civic sign",
    "retaining wall",
    "public railing",
    "public infrastructure",
  ],
};

const CRITICAL_KEYWORDS = [
  "life threatening",
  "injury",
  "injured",
  "electric shock",
  "live wire",
  "collapsed",
  "immediate danger",
  "severe flooding",
];

const HIGH_KEYWORDS = [
  "unsafe",
  "hazard",
  "flood",
  "overflow",
  "blocked",
  "accident",
  "danger",
  "sewage",
];

function hasKeyword(text: string, keywords: readonly string[]): boolean {
  return keywords.some((keyword) => text.includes(keyword));
}

function reportedSeveritySuggestion(
  severity: Complaint["severity"]
): AISeveritySuggestion {
  switch (severity) {
    case "Low":
      return "Low";
    case "Moderate":
      return "Medium";
    case "High":
      return "High";
    case "Urgent":
      return "Critical";
  }
}

function suggestSeverity(
  text: string,
  reportedSeverity: Complaint["severity"]
): { severity: AISeveritySuggestion; explanation: string } {
  if (hasKeyword(text, CRITICAL_KEYWORDS)) {
    return {
      severity: "Critical",
      explanation:
        "A deterministic demo keyword rule found wording that may indicate an immediate safety concern. An officer must verify the situation.",
    };
  }

  if (hasKeyword(text, HIGH_KEYWORDS)) {
    return {
      severity: "High",
      explanation:
        "A deterministic demo keyword rule found wording associated with a potential hazard. An officer must verify the urgency.",
    };
  }

  const severity = reportedSeveritySuggestion(reportedSeverity);
  return {
    severity,
    explanation: `No urgent hazard keyword was matched. This demo suggestion mirrors the citizen-reported urgency (${reportedSeverity}) using the Low, Medium, High, Critical scale.`,
  };
}

function suggestCategory(
  text: string,
  selectedCategoryId: string
): {
  categoryId: string | null;
  explanation: string;
  requiresReview: boolean;
} {
  const scored = Object.entries(CATEGORY_KEYWORDS).map(
    ([categoryId, keywords]) => ({
      categoryId,
      matchedKeywords: keywords.filter((keyword) => text.includes(keyword)),
    })
  );
  const highestScore = Math.max(
    0,
    ...scored.map((item) => item.matchedKeywords.length)
  );
  const matches = scored.filter(
    (item) => item.matchedKeywords.length === highestScore && highestScore > 0
  );
  const category =
    matches.length === 1
      ? getCategoryById(matches[0].categoryId)
      : getCategoryById(selectedCategoryId);

  if (!category) {
    return {
      categoryId: null,
      explanation:
        "No valid category could be suggested from the available complaint details. A municipal officer should review it.",
      requiresReview: true,
    };
  }

  if (matches.length !== 1) {
    return {
      categoryId: category.id,
      explanation:
        "The demo rules did not find one clear service-category match. The citizen-selected category is shown as a provisional suggestion for officer review.",
      requiresReview: true,
    };
  }

  return {
    categoryId: category.id,
    explanation: `The demo rules matched ${matches[0].matchedKeywords.join(", ")} in the complaint text to this service category.`,
    requiresReview: false,
  };
}

function buildMissingInformation(complaint: Complaint): readonly string[] {
  const missing: string[] = [];
  const text = `${complaint.title} ${complaint.description}`.toLowerCase();
  const hasDuration =
    /\b(since|today|yesterday|last night|for \d+|hours?|days?|weeks?|months?)\b/.test(
      text
    );
  const hasImpact =
    /\b(affect|impact|pedestrian|vehicle|resident|safety|hazard|blocked|access)\b/.test(
      text
    );
  const hasSpecificLocation =
    Boolean(complaint.location.landmarkOrAddress.trim()) ||
    complaint.location.coordinates !== null;

  if (!hasSpecificLocation) {
    missing.push(
      "Add a nearby landmark or map pin to help identify the exact location."
    );
  }
  if (!hasDuration) {
    missing.push("Say when the issue began or how long it has been present.");
  }
  if (!hasImpact) {
    missing.push("Describe who or what is affected by the issue.");
  }
  if (complaint.photoUrls.length === 0) {
    missing.push(
      "If safe and available, attach a recent photo; this demo does not analyze image contents."
    );
  }
  if (
    complaint.location.jurisdictionStatus !==
    "Moodabidri TMC (Historical Ward Reference)"
  ) {
    missing.push(
      "Verify whether the reported location falls within Moodabidri TMC; the wider Local Planning Area is not treated as the TMC jurisdiction."
    );
  }

  return missing;
}

export function createDemoAnalysisResult(
  complaint: Complaint
): AIAnalysisResult {
  const text = `${complaint.title} ${complaint.description}`.toLowerCase();
  const categorySuggestion = suggestCategory(text, complaint.categoryId);
  const severitySuggestion = suggestSeverity(text, complaint.severity);
  const category = categorySuggestion.categoryId
    ? getCategoryById(categorySuggestion.categoryId)
    : undefined;
  const missingInformation = buildMissingInformation(complaint);
  const requiresReview =
    categorySuggestion.requiresReview ||
    complaint.description.trim().length < 20 ||
    complaint.location.jurisdictionStatus !==
      "Moodabidri TMC (Historical Ward Reference)";
  const extractedInfo = [
    `Reported issue: ${complaint.title}`,
    `Citizen-selected category: ${
      getCategoryById(complaint.categoryId)?.name ?? "Not available"
    }`,
    `Reported location: ${complaint.location.localityDisplayLabel}`,
    `Citizen-reported urgency: ${complaint.severity}`,
    `Photo attachments: ${complaint.photoUrls.length}; image contents are not analyzed.`,
  ];

  return {
    id: complaint.aiAnalysisId ?? `ai-demo-${complaint.id}`,
    complaintId: complaint.id,
    analysisType: "rule_based_demo",
    isSyntheticDemo: true,
    verificationLabel: "Synthetic demonstration data",
    disclaimer: DEMO_ANALYSIS_DISCLAIMER,
    analysisStatus: requiresReview ? "Requires Review" : "Completed",
    suggestedCategoryId: categorySuggestion.categoryId,
    categoryExplanation: categorySuggestion.explanation,
    suggestedSeverity: severitySuggestion.severity,
    priorityExplanation: severitySuggestion.explanation,
    extractedInfo,
    evidenceSummary:
      "This rule-based demo uses complaint text and provided metadata only. Image contents are not analyzed.",
    confidence: null,
    uncertainOrMissingInfo: missingInformation,
    suggestedServiceGroup: category?.functionalServiceGroup ?? null,
    humanReviewStatus: "Pending Officer Review",
    officerCategoryOverrideId: null,
    officerReviewedAt: null,
    generatedAt: complaint.submittedAt,
  };
}

export function createFailedDemoAnalysis(
  complaint: Complaint
): AIAnalysisResult {
  return {
    id: complaint.aiAnalysisId ?? `ai-demo-${complaint.id}`,
    complaintId: complaint.id,
    analysisType: "rule_based_demo",
    isSyntheticDemo: true,
    verificationLabel: "Synthetic demonstration data",
    disclaimer: DEMO_ANALYSIS_DISCLAIMER,
    analysisStatus: "Failed",
    suggestedCategoryId: null,
    categoryExplanation:
      "The complaint was saved, but its demo analysis could not be completed. Review the complaint details manually.",
    suggestedSeverity: null,
    priorityExplanation: "No severity suggestion is available.",
    extractedInfo: [],
    evidenceSummary: "Image contents are not analyzed by this demo.",
    confidence: null,
    uncertainOrMissingInfo: [],
    suggestedServiceGroup: null,
    humanReviewStatus: "Pending Officer Review",
    officerCategoryOverrideId: null,
    officerReviewedAt: null,
    generatedAt: new Date().toISOString(),
  };
}

export const demoAnalysisService: ComplaintAnalysisService = {
  async analyzeComplaint(complaint) {
    return createDemoAnalysisResult(complaint);
  },
};
