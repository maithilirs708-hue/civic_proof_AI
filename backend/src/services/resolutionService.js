const { randomUUID } = require("node:crypto");
const Complaint = require("../models/Complaint");
const ResolutionEvidence = require("../models/ResolutionEvidence");
const { toComplaintResponse, toResolutionResponse } = require("./mappingService");
const { HttpError } = require("../utils/httpError");

const TMC_JURISDICTION = "Moodabidri TMC (Historical Ward Reference)";

function evaluateDiscrepancies(complaint, input, submittedAt) {
  const result = [];
  const prefix = `disc-${complaint.id}-${submittedAt.getTime()}`;
  function add(suffix, field, summary) {
    result.push({ id: `${prefix}-${suffix}`, field, summary, requiresHumanReview: true });
  }
  if (!input.resolutionCoordinates) {
    add("location", "Location", "No map coordinates were supplied for this resolution; a person must confirm that it matches the reported site.");
  }
  if (complaint.location.jurisdictionStatus !== TMC_JURISDICTION) {
    add("scope", "Scope", "The complaint location needs jurisdiction verification before municipal responsibility is assumed.");
  }
  if (complaint.photoUrls.length === 0) {
    add("evidence", "Evidence Clarity", "No original complaint photograph is available for side-by-side comparison. Image contents are not automatically analyzed.");
  }
  const originalLabel = complaint.location.landmarkOrAddress.trim().toLowerCase();
  const resolutionLabel = input.resolutionLocationLabel?.trim().toLowerCase();
  if (originalLabel && resolutionLabel && originalLabel !== resolutionLabel) {
    add("label", "Location", "The reported and resolution location labels differ; confirm the relationship manually.");
  }
  return result;
}

async function getResolution(complaintId) {
  const complaint = await Complaint.findById(complaintId);
  if (!complaint) throw new HttpError(404, "COMPLAINT_NOT_FOUND", "Complaint was not found.");
  return toResolutionResponse(await ResolutionEvidence.findOne({ complaintId: String(complaint._id) }).lean());
}

async function submitResolution(complaintId, input) {
  const complaintDoc = await Complaint.findById(complaintId);
  if (!complaintDoc) throw new HttpError(404, "COMPLAINT_NOT_FOUND", "Complaint was not found.");
  if (complaintDoc.status !== "In Progress" && complaintDoc.status !== "Reopened") {
    throw new HttpError(
      409,
      "INVALID_RESOLUTION_STATUS",
      "Move the complaint to In Progress before submitting resolution evidence."
    );
  }
  const existing = await ResolutionEvidence.findOne({ complaintId: String(complaintDoc._id) });
  if (existing) throw new HttpError(409, "RESOLUTION_ALREADY_EXISTS", "A resolution has already been submitted for this complaint.");

  const complaint = toComplaintResponse(complaintDoc);
  const submittedAt = new Date();
  const resolutionId = randomUUID();
  const resolution = await ResolutionEvidence.create({
    id: resolutionId,
    complaintId: complaint.id,
    isSyntheticDemo: true,
    verificationLabel: "Synthetic demonstration data",
    originalPhotoUrl: complaint.photoUrls[0] || "",
    originalPhotoAlt: complaint.photoAlts[0] || "Original complaint photo",
    resolutionPhotoUrl: input.resolutionPhotoUrl,
    resolutionPhotoAlt: input.resolutionPhotoAlt,
    originalLocationLabel: complaint.location.landmarkOrAddress,
    resolutionLocationLabel: input.resolutionLocationLabel,
    resolutionCoordinates: input.resolutionCoordinates || null,
    submittedAt,
    officerSummary: input.officerSummary,
    verificationStatus: "Awaiting Citizen Verification",
    discrepancies: evaluateDiscrepancies(complaint, input, submittedAt),
  });
  complaintDoc.resolutionEvidenceId = resolutionId;
  complaintDoc.status = "Resolved";
  complaintDoc.updatedAt = submittedAt;
  complaintDoc.timeline.push({
    id: randomUUID(),
    timestamp: submittedAt,
    status: "Resolved",
    actorRole: "Municipal Officer",
    actorLabel: "Municipal officer",
    summary: "Resolution evidence submitted; awaiting citizen verification.",
  });
  await complaintDoc.save();
  return toResolutionResponse(resolution);
}

async function verifyResolution(complaintId, resolutionId, input) {
  const complaint = await Complaint.findById(complaintId);
  if (!complaint) throw new HttpError(404, "COMPLAINT_NOT_FOUND", "Complaint was not found.");
  const resolution = await ResolutionEvidence.findOne({
    id: resolutionId,
    complaintId: String(complaint._id),
  });
  if (!resolution) throw new HttpError(404, "RESOLUTION_NOT_FOUND", "Resolution evidence was not found.");
  if (resolution.verificationStatus !== "Awaiting Citizen Verification") {
    throw new HttpError(409, "RESOLUTION_ALREADY_REVIEWED", "This resolution has already been reviewed by the citizen.");
  }
  const now = new Date();
  resolution.verificationStatus = input.action === "confirm" ? "Confirmed by Citizen" : "Reopened by Citizen";
  if (input.feedback !== undefined) resolution.citizenFeedback = input.feedback;
  resolution.citizenRespondedAt = now;
  await resolution.save();
  const nextStatus = input.action === "confirm" ? "Resolved" : "Reopened";
  complaint.status = nextStatus;
  complaint.updatedAt = now;
  complaint.timeline.push({
    id: randomUUID(),
    timestamp: now,
    status: nextStatus,
    actorRole: "Citizen",
    actorLabel: "Citizen",
    summary: input.action === "confirm" ? "Citizen confirmed the submitted resolution." : `Citizen requested reopening: ${input.feedback}`,
  });
  await complaint.save();
  return toResolutionResponse(resolution);
}

async function verifyLatestResolution(complaintId, input) {
  const complaint = await Complaint.findById(complaintId);
  if (!complaint) throw new HttpError(404, "COMPLAINT_NOT_FOUND", "Complaint was not found.");
  if (!complaint.resolutionEvidenceId) {
    throw new HttpError(404, "RESOLUTION_NOT_FOUND", "Resolution evidence was not found.");
  }
  return verifyResolution(complaintId, complaint.resolutionEvidenceId, input);
}

async function disputeResolution(complaintId, input) {
  const complaint = await Complaint.findById(complaintId);
  if (!complaint) throw new HttpError(404, "COMPLAINT_NOT_FOUND", "Complaint was not found.");
  if (!complaint.resolutionEvidenceId) {
    throw new HttpError(404, "RESOLUTION_NOT_FOUND", "Resolution evidence was not found.");
  }
  const resolution = await ResolutionEvidence.findOne({
    id: complaint.resolutionEvidenceId,
    complaintId: String(complaint._id),
  });
  if (!resolution) throw new HttpError(404, "RESOLUTION_NOT_FOUND", "Resolution evidence was not found.");
  if (resolution.verificationStatus !== "Awaiting Citizen Verification") {
    throw new HttpError(409, "RESOLUTION_ALREADY_REVIEWED", "This resolution has already been reviewed.");
  }
  const now = new Date();
  resolution.verificationStatus = "Discrepancy Flagged for Human Review";
  resolution.citizenFeedback = input.reason;
  resolution.citizenRespondedAt = now;
  await resolution.save();
  complaint.status = "Reopened";
  complaint.updatedAt = now;
  complaint.timeline.push({
    id: randomUUID(),
    timestamp: now,
    status: "Reopened",
    actorRole: "Citizen",
    actorLabel: "Citizen",
    summary: `Citizen disputed the resolution: ${input.reason}`,
  });
  await complaint.save();
  return toResolutionResponse(resolution);
}

module.exports = {
  getResolution,
  submitResolution,
  verifyResolution,
  verifyLatestResolution,
  disputeResolution,
  evaluateDiscrepancies,
};
