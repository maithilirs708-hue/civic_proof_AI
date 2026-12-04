const mongoose = require("mongoose");

const analysisSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    complaintId: { type: String, required: true, unique: true, index: true },
    analysisType: { type: String, enum: ["rule_based_demo"], default: "rule_based_demo", required: true },
    isSyntheticDemo: { type: Boolean, default: false, required: true },
    verificationLabel: { type: String, enum: ["Officially verified", "Historical government reference", "Awaiting verification", "Synthetic demonstration data"], required: true },
    disclaimer: { type: String, required: true },
    analysisStatus: { type: String, enum: ["Pending", "Completed", "Failed", "Requires Review"], required: true },
    suggestedCategoryId: { type: String, default: null },
    categoryConfidenceScore: { type: Number, min: 0, max: 1, default: null },
    alternativeCategoryId: { type: String, default: null },
    alternativeCategoryConfidenceScore: { type: Number, min: 0, max: 1, default: null },
    categoryExplanation: { type: String, required: true },
    suggestedSeverity: { type: String, enum: ["Low", "Medium", "High", "Critical"], default: null },
    severityConfidenceScore: { type: Number, min: 0, max: 1, default: null },
    priorityExplanation: { type: String, required: true },
    urgencyIndicators: { type: [mongoose.Schema.Types.Mixed], default: [] },
    severityDimensions: { type: [mongoose.Schema.Types.Mixed], default: [] },
    affectedPeopleMentioned: { type: String, default: null },
    clarificationQuestions: { type: [String], default: [] },
    missingInformation: { type: [mongoose.Schema.Types.Mixed], default: [] },
    relatedComplaints: { type: [mongoose.Schema.Types.Mixed], default: [] },
    explainability: { type: mongoose.Schema.Types.Mixed, default: null },
    extractedInfo: { type: [String], default: [] },
    evidenceSummary: { type: String, required: true },
    confidence: { type: mongoose.Schema.Types.Mixed, default: null },
    uncertainOrMissingInfo: { type: [String], default: [] },
    suggestedServiceGroup: { type: String, default: null },
    humanReviewStatus: {
      type: String,
      enum: ["Pending Officer Review", "Accepted by Officer", "Modified by Officer", "Dismissed by Officer"],
      default: "Pending Officer Review",
      required: true,
    },
    officerCategoryOverrideId: { type: String, default: null },
    officerSeverityOverride: {
      type: String,
      enum: ["Low", "Medium", "High", "Critical", null],
      default: null,
    },
    officerReviewNote: { type: String, default: undefined },
    officerReviewedAt: { type: Date, default: null },
    generatedAt: { type: Date, required: true },
  },
  { timestamps: false, versionKey: false }
);

module.exports =
  mongoose.models.AIAnalysis || mongoose.model("AIAnalysis", analysisSchema);
