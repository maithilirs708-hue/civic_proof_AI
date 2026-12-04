const mongoose = require("mongoose");

const discrepancySchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    field: { type: String, enum: ["Location", "Timestamp", "Evidence Clarity", "Scope"], required: true },
    summary: { type: String, required: true },
    requiresHumanReview: { type: Boolean, enum: [true], default: true, required: true },
  },
  { _id: false }
);

const coordinatesSchema = new mongoose.Schema(
  { lat: { type: Number, required: true }, lng: { type: Number, required: true } },
  { _id: false }
);

const originalPhotoSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    altText: { type: String, required: true },
    recordedAt: { type: Date, required: true },
  },
  { _id: false }
);

const resolutionVersionSchema = new mongoose.Schema(
  {
    versionNumber: { type: Number, required: true },
    resolutionPhotoUrl: { type: String, required: true },
    resolutionPhotoAlt: { type: String, required: true },
    resolutionLocationLabel: { type: String, default: null },
    resolutionCoordinates: { type: coordinatesSchema, default: null },
    submittedAt: { type: Date, required: true },
    officerSummary: { type: String, required: true },
    verificationStatus: {
      type: String,
      enum: [
        "Awaiting Citizen Verification",
        "Confirmed by Citizen",
        "Reopened by Citizen",
        "Discrepancy Flagged for Human Review",
      ],
      required: true,
    },
    citizenFeedback: { type: String, default: undefined },
    citizenRespondedAt: { type: Date, default: undefined },
  },
  { _id: false }
);

const auditEventSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    action: {
      type: String,
      enum: [
        "ResolutionSubmitted",
        "ResolutionResubmitted",
        "CitizenConfirmed",
        "CitizenDisputed",
      ],
      required: true,
    },
    timestamp: { type: Date, required: true },
    actorRole: { type: String, enum: ["Municipal Officer", "Citizen"], required: true },
    actorLabel: { type: String, required: true },
    actorId: { type: String, default: null },
    actorIdentityStatus: {
      type: String,
      enum: ["Verified", "Unverified"],
      default: "Unverified",
      required: true,
    },
    summary: { type: String, required: true },
    versionNumber: { type: Number, required: true },
    supportingPhotoUrl: { type: String, default: undefined },
  },
  { _id: false }
);

const resolutionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    complaintId: { type: String, required: true, unique: true, index: true },
    isSyntheticDemo: { type: Boolean, default: false, required: true },
    verificationLabel: { type: String, enum: ["Officially verified", "Historical government reference", "Awaiting verification", "Synthetic demonstration data"], required: true },
    originalPhotoUrl: { type: String, default: "" },
    originalPhotoAlt: { type: String, required: true },
    originalPhotos: { type: [originalPhotoSchema], default: [] },
    resolutionPhotoUrl: { type: String, required: true },
    resolutionPhotoAlt: { type: String, required: true },
    originalLocationLabel: { type: String, required: true },
    resolutionLocationLabel: { type: String, default: null },
    resolutionCoordinates: { type: coordinatesSchema, default: null },
    submittedAt: { type: Date, required: true },
    currentVersion: { type: Number, default: 1, min: 1, required: true },
    previousVersions: { type: [resolutionVersionSchema], default: [] },
    auditHistory: { type: [auditEventSchema], default: [] },
    officerSummary: { type: String, required: true },
    verificationStatus: {
      type: String,
      enum: ["Awaiting Citizen Verification", "Confirmed by Citizen", "Reopened by Citizen", "Discrepancy Flagged for Human Review"],
      default: "Awaiting Citizen Verification",
      required: true,
    },
    discrepancies: { type: [discrepancySchema], default: [] },
    citizenFeedback: { type: String, default: undefined },
    citizenRespondedAt: { type: Date, default: undefined },
  },
  { timestamps: false, versionKey: false }
);

module.exports =
  mongoose.models.ResolutionEvidence ||
  mongoose.model("ResolutionEvidence", resolutionSchema);
