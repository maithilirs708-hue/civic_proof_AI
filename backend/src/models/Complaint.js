const mongoose = require("mongoose");

const coordinateSchema = new mongoose.Schema(
  { lat: { type: Number, required: true }, lng: { type: Number, required: true } },
  { _id: false }
);

const locationSchema = new mongoose.Schema(
  {
    wardNumber: { type: Number, default: null },
    localityReferenceId: { type: String, default: null },
    localityDisplayLabel: { type: String, required: true },
    planningAreaSettlementId: { type: String, default: null },
    landmarkOrAddress: { type: String, default: "" },
    address: { type: String, default: null },
    coordinates: { type: coordinateSchema, default: null },
    stateId: { type: String, default: null },
    districtId: { type: String, default: null },
    municipalityId: { type: String, default: null },
    jurisdictionStatus: {
      type: String,
      enum: [
        "Jurisdiction verified",
        "Local Planning Area (Outside Verified Boundary)",
        "Jurisdiction verification required",
        "Jurisdiction verification pending",
      ],
      required: true,
    },
    jurisdictionMessage: { type: String, required: true },
  },
  { _id: false }
);

const timelineEventSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    timestamp: { type: Date, required: true },
    status: {
      type: String,
      enum: ["Submitted", "Under Review", "Assigned", "In Progress", "Resolved", "Reopened"],
      required: true,
    },
    previousStatus: {
      type: String,
      enum: ["Submitted", "Under Review", "Assigned", "In Progress", "Resolved", "Reopened"],
      default: undefined,
    },
    actorRole: { type: String, enum: ["Citizen", "Municipal Officer", "System"], required: true },
    actorLabel: { type: String, required: true },
    actorId: { type: String, default: null },
    actorIdentityStatus: {
      type: String,
      enum: ["Verified", "Unverified"],
      default: "Unverified",
      required: true,
    },
    summary: { type: String, required: true },
  },
  { _id: false }
);

const complaintSchema = new mongoose.Schema(
  {
    referenceNumber: { type: String, required: true, unique: true, index: true },
    isSyntheticDemo: { type: Boolean, default: false, required: true },
    verificationLabel: {
      type: String,
      enum: ["Officially verified", "Historical government reference", "Awaiting verification", "Synthetic demonstration data"],
      default: "Awaiting verification",
      required: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    categoryId: { type: String, required: true, index: true },
    status: {
      type: String,
      enum: ["Submitted", "Under Review", "Assigned", "In Progress", "Resolved", "Reopened"],
      default: "Submitted",
      required: true,
      index: true,
    },
    severity: { type: String, enum: ["Low", "Moderate", "High", "Urgent"], required: true },
    officerPriority: { type: String, enum: ["Routine", "Standard", "High", "Urgent"], default: null },
    officerCategoryId: { type: String, default: null },
    assignedServiceGroup: { type: String, default: null },
    location: { type: locationSchema, required: true },
    photoUrls: { type: [String], default: [] },
    photoAlts: { type: [String], default: [] },
    submittedAt: { type: Date, required: true, default: Date.now, index: true },
    updatedAt: { type: Date, required: true, default: Date.now },
    slaTargetHours: { type: Number, required: true },
    slaPolicyStatus: {
      type: String,
      enum: ["Configurable demonstration target"],
      default: "Configurable demonstration target",
      required: true,
    },
    timeline: { type: [timelineEventSchema], default: [] },
    aiAnalysisId: { type: String, default: null },
    resolutionEvidenceId: { type: String, default: null },
    reporterUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    reporterLabel: { type: String, required: true, default: "Anonymous citizen" },
  },
  { timestamps: false, versionKey: false }
);

complaintSchema.index({ "location.wardNumber": 1, categoryId: 1, status: 1 });

module.exports =
  mongoose.models.Complaint || mongoose.model("Complaint", complaintSchema);
