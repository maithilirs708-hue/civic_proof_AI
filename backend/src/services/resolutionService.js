const fs = require("node:fs/promises");
const path = require("node:path");
const { randomUUID } = require("node:crypto");
const { env } = require("../config/env");
const Complaint = require("../models/Complaint");
const ResolutionEvidence = require("../models/ResolutionEvidence");
const UploadedAsset = require("../models/UploadedAsset");
const { toComplaintResponse, toResolutionResponse } = require("./mappingService");
const { HttpError } = require("../utils/httpError");

const TMC_JURISDICTION = "Jurisdiction verified";
const ALLOWED_UPLOAD_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

function evaluateDiscrepancies(complaint, input, submittedAt, missingOriginalPhotoUrls = []) {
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
    add("evidence", "Evidence Clarity", "No original complaint photograph is available for side-by-side comparison. Uploaded photos may be analyzed by the connected AI vision provider.");
  } else if (missingOriginalPhotoUrls.length > 0) {
    add("original-reference", "Evidence Clarity", "At least one original photograph reference is unavailable on this server; review the retained reference before assessing the resolution.");
  }
  const originalLabel = (
    complaint.location.landmarkOrAddress ||
    complaint.location.address ||
    ""
  ).trim().toLowerCase();
  const resolutionLabel = input.resolutionLocationLabel?.trim().toLowerCase();
  if (originalLabel && resolutionLabel && originalLabel !== resolutionLabel) {
    add("label", "Location", "The reported and resolution location labels differ; confirm the relationship manually.");
  }
  return result;
}

function parseUploadReference(photoUrl, requestOrigin) {
  let parsed;
  try {
    parsed = new URL(photoUrl, "http://civicproof.invalid");
  } catch {
    throw new HttpError(422, "INVALID_EVIDENCE_REFERENCE", "Evidence must reference an uploaded image.");
  }

  if (
    parsed.origin !== "http://civicproof.invalid" &&
    requestOrigin &&
    parsed.origin !== requestOrigin
  ) {
    throw new HttpError(422, "INVALID_EVIDENCE_REFERENCE", "Evidence must reference an upload from this API.");
  }

  const encodedName = parsed.pathname.startsWith("/uploads/")
    ? parsed.pathname.slice("/uploads/".length)
    : "";
  let fileName;
  try {
    fileName = decodeURIComponent(encodedName);
  } catch {
    fileName = "";
  }
  if (
    !fileName ||
    fileName.includes("/") ||
    fileName.includes("\\") ||
    path.basename(fileName) !== fileName ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|jpeg|png|webp)$/i.test(fileName) ||
    !ALLOWED_UPLOAD_EXTENSIONS.has(path.extname(fileName).toLowerCase()) ||
    parsed.search ||
    parsed.hash
  ) {
    throw new HttpError(422, "INVALID_EVIDENCE_REFERENCE", "Evidence must reference an uploaded image.");
  }
  return fileName;
}

async function uploadedFileExists(photoUrl, requestOrigin) {
  const fileName = parseUploadReference(photoUrl, requestOrigin);
  try {
    const stat = await fs.stat(path.join(env.uploadDir, fileName));
    return stat.isFile();
  } catch (error) {
    if (error.code === "ENOENT") return false;
    throw error;
  }
}

async function requireUploadedFile(photoUrl, requestOrigin, fieldName) {
  if (!(await uploadedFileExists(photoUrl, requestOrigin))) {
    throw new HttpError(
      422,
      "EVIDENCE_FILE_NOT_FOUND",
      `${fieldName} does not reference an image currently stored by this API.`
    );
  }
}

async function originalPhotoAvailable(photoUrl, requestOrigin) {
  try {
    return await uploadedFileExists(photoUrl, requestOrigin);
  } catch (error) {
    if (error instanceof HttpError && error.code === "INVALID_EVIDENCE_REFERENCE") {
      return false;
    }
    throw error;
  }
}

function createAuditEvent(action, timestamp, actorRole, summary, versionNumber, supportingPhotoUrl, authenticatedUser) {
  return {
    id: randomUUID(),
    action,
    timestamp,
    actorRole,
    actorLabel: authenticatedUser
      ? `${actorRole === "Citizen" ? "Citizen" : "Municipal officer"} (verified account)`
      : `${actorRole === "Citizen" ? "Citizen" : "Municipal officer"} (unverified demo actor)`,
    actorId: authenticatedUser?.id ?? null,
    actorIdentityStatus: authenticatedUser ? "Verified" : "Unverified",
    summary,
    versionNumber,
    ...(supportingPhotoUrl ? { supportingPhotoUrl } : {}),
  };
}

function snapshotVersion(resolution) {
  return {
    versionNumber: resolution.currentVersion,
    resolutionPhotoUrl: resolution.resolutionPhotoUrl,
    resolutionPhotoAlt: resolution.resolutionPhotoAlt,
    resolutionLocationLabel: resolution.resolutionLocationLabel,
    resolutionCoordinates: resolution.resolutionCoordinates,
    submittedAt: resolution.submittedAt,
    officerSummary: resolution.officerSummary,
    verificationStatus: resolution.verificationStatus,
    ...(resolution.citizenFeedback === undefined ? {} : { citizenFeedback: resolution.citizenFeedback }),
    ...(resolution.citizenRespondedAt === undefined ? {} : { citizenRespondedAt: resolution.citizenRespondedAt }),
  };
}

async function getLinkedResolution(complaint) {
  const complaintId = String(complaint._id);
  if (!complaint.resolutionEvidenceId) {
    const orphan = await ResolutionEvidence.findOne({ complaintId }).lean();
    if (orphan) {
      throw new HttpError(409, "BROKEN_RESOLUTION_REFERENCE", "Resolution evidence exists but the complaint does not reference it.");
    }
    return null;
  }
  const resolution = await ResolutionEvidence.findOne({
    id: complaint.resolutionEvidenceId,
    complaintId,
  });
  if (!resolution) {
    throw new HttpError(409, "BROKEN_RESOLUTION_REFERENCE", "The complaint references missing or mismatched resolution evidence.");
  }
  return resolution;
}

function createComplaintTimelineEvent(timestamp, status, previousStatus, actorRole, summary, authenticatedUser) {
  return {
    id: randomUUID(),
    timestamp,
    status,
    ...(previousStatus === status ? {} : { previousStatus }),
    actorRole,
    actorLabel: authenticatedUser
      ? `${actorRole === "Citizen" ? "Citizen" : "Municipal officer"} (verified account)`
      : `${actorRole === "Citizen" ? "Citizen" : "Municipal officer"} (unverified demo actor)`,
    actorId: authenticatedUser?.id ?? null,
    actorIdentityStatus: authenticatedUser ? "Verified" : "Unverified",
    summary,
  };
}

async function getResolution(complaintId) {
  const complaint = await Complaint.findById(complaintId);
  if (!complaint) throw new HttpError(404, "COMPLAINT_NOT_FOUND", "Complaint was not found.");
  return toResolutionResponse(await getLinkedResolution(complaint));
}

async function submitResolution(complaintId, input, requestOrigin, authenticatedUser = null) {
  if (!authenticatedUser) {
    throw new HttpError(401, "AUTHENTICATION_REQUIRED", "Sign in to submit resolution evidence.");
  }
  if (authenticatedUser.role !== "Officer") {
    throw new HttpError(403, "FORBIDDEN", "Only officers can submit resolution evidence.");
  }
  const complaintDoc = await Complaint.findById(complaintId);
  if (!complaintDoc) throw new HttpError(404, "COMPLAINT_NOT_FOUND", "Complaint was not found.");
  if (complaintDoc.status !== "In Progress" && complaintDoc.status !== "Reopened") {
    throw new HttpError(
      409,
      "INVALID_RESOLUTION_STATUS",
      "Move the complaint to In Progress before submitting resolution evidence."
    );
  }
  await requireUploadedFile(input.resolutionPhotoUrl, requestOrigin, "Resolution photograph");
  const filename = parseUploadReference(input.resolutionPhotoUrl, requestOrigin);
  const uploadedAsset = await UploadedAsset.findOne({
    filename,
    ownerId: authenticatedUser.id,
  }).select("_id").lean();
  if (!uploadedAsset) {
    throw new HttpError(422, "INVALID_EVIDENCE_REFERENCE", "Resolution evidence must be uploaded by the authenticated officer.");
  }
  if (complaintDoc.reporterUserId) {
    await UploadedAsset.updateOne(
      { _id: uploadedAsset._id },
      { $addToSet: { sharedWith: complaintDoc.reporterUserId } }
    );
  }

  const complaint = toComplaintResponse(complaintDoc);
  const submittedAt = new Date();
  const originalPhotos = complaint.photoUrls.map((url, index) => ({
    url,
    altText: complaint.photoAlts[index] || `Original complaint photo ${index + 1}`,
    recordedAt: new Date(complaint.submittedAt),
  }));
  const missingOriginalPhotoUrls = [];
  for (const photo of originalPhotos) {
    if (!(await originalPhotoAvailable(photo.url, requestOrigin))) {
      missingOriginalPhotoUrls.push(photo.url);
    }
  }
  const discrepancies = evaluateDiscrepancies(
    complaint,
    input,
    submittedAt,
    missingOriginalPhotoUrls
  );
  const nextVerificationStatus = discrepancies.length > 0
    ? "Discrepancy Flagged for Human Review"
    : "Awaiting Citizen Verification";
  const linkedResolution = await getLinkedResolution(complaintDoc);
  let resolution;

  if (linkedResolution) {
    if (
      linkedResolution.verificationStatus !== "Reopened by Citizen" &&
      linkedResolution.verificationStatus !== "Discrepancy Flagged for Human Review"
    ) {
      throw new HttpError(409, "RESOLUTION_ALREADY_EXISTS", "The current resolution must be disputed or reopened before another submission.");
    }
    const versionNumber = linkedResolution.currentVersion + 1;
    const event = createAuditEvent(
      "ResolutionResubmitted",
      submittedAt,
      "Municipal Officer",
      "Officer submitted a new resolution evidence version.",
      versionNumber,
      undefined,
      authenticatedUser
    );
    resolution = await ResolutionEvidence.findOneAndUpdate(
      {
        id: linkedResolution.id,
        complaintId: complaint.id,
        currentVersion: linkedResolution.currentVersion,
        verificationStatus: linkedResolution.verificationStatus,
      },
      {
        $set: {
          resolutionPhotoUrl: input.resolutionPhotoUrl,
          resolutionPhotoAlt: input.resolutionPhotoAlt,
          resolutionLocationLabel: input.resolutionLocationLabel,
          resolutionCoordinates: input.resolutionCoordinates || null,
          submittedAt,
          officerSummary: input.officerSummary,
          verificationStatus: nextVerificationStatus,
          discrepancies,
          currentVersion: versionNumber,
        },
        $unset: { citizenFeedback: "", citizenRespondedAt: "" },
        $push: {
          previousVersions: snapshotVersion(linkedResolution),
          auditHistory: event,
        },
      },
      { new: true, runValidators: true }
    );
    if (!resolution) {
      throw new HttpError(409, "RESOLUTION_CHANGED", "Resolution evidence changed while this submission was being saved. Refresh and try again.");
    }
  } else {
    const resolutionId = randomUUID();
    const event = createAuditEvent(
      "ResolutionSubmitted",
      submittedAt,
      "Municipal Officer",
      "Officer submitted the initial resolution evidence.",
      1,
      undefined,
      authenticatedUser
    );
    try {
      resolution = await ResolutionEvidence.create({
        id: resolutionId,
        complaintId: complaint.id,
        isSyntheticDemo: true,
        verificationLabel: "Synthetic demonstration data",
        originalPhotoUrl: originalPhotos[0]?.url || "",
        originalPhotoAlt: originalPhotos[0]?.altText || "Original complaint photo",
        originalPhotos,
        resolutionPhotoUrl: input.resolutionPhotoUrl,
        resolutionPhotoAlt: input.resolutionPhotoAlt,
        originalLocationLabel:
          complaint.location.landmarkOrAddress ||
          complaint.location.address ||
          complaint.location.localityDisplayLabel,
        resolutionLocationLabel: input.resolutionLocationLabel,
        resolutionCoordinates: input.resolutionCoordinates || null,
        submittedAt,
        currentVersion: 1,
        previousVersions: [],
        auditHistory: [event],
        officerSummary: input.officerSummary,
        verificationStatus: nextVerificationStatus,
        discrepancies,
      });
    } catch (error) {
      if (error.code === 11000) {
        throw new HttpError(409, "RESOLUTION_ALREADY_EXISTS", "A resolution was submitted concurrently. Refresh the complaint before continuing.");
      }
      throw error;
    }
  }

  const previousStatus = complaintDoc.status;
  const updatedComplaint = await Complaint.findOneAndUpdate(
    {
      _id: complaintDoc._id,
      status: previousStatus,
      resolutionEvidenceId: complaintDoc.resolutionEvidenceId,
    },
    {
      $set: {
        resolutionEvidenceId: resolution.id,
        status: "Resolved",
        updatedAt: submittedAt,
      },
      $push: {
        timeline: createComplaintTimelineEvent(
          submittedAt,
          "Resolved",
          previousStatus,
          "Municipal Officer",
          "Resolution evidence submitted; awaiting citizen verification.",
          authenticatedUser
        ),
      },
    },
    { new: true, runValidators: true }
  );
  if (!updatedComplaint) {
    throw new HttpError(409, "COMPLAINT_CHANGED", "Complaint status changed while resolution evidence was being submitted. Review the saved evidence before retrying.");
  }
  return toResolutionResponse(resolution);
}

async function recordCitizenAction(complaintId, resolutionId, input, requestOrigin, authenticatedUser = null) {
  if (!authenticatedUser) {
    throw new HttpError(401, "AUTHENTICATION_REQUIRED", "Sign in to respond to resolution evidence.");
  }
  if (authenticatedUser.role !== "Citizen") {
    throw new HttpError(403, "FORBIDDEN", "Only citizens can respond to resolution evidence.");
  }
  const complaint = await Complaint.findById(complaintId);
  if (!complaint) throw new HttpError(404, "COMPLAINT_NOT_FOUND", "Complaint was not found.");
  const linkedResolution = await getLinkedResolution(complaint);
  if (!linkedResolution) throw new HttpError(404, "RESOLUTION_NOT_FOUND", "Resolution evidence was not found.");
  if (resolutionId && resolutionId !== linkedResolution.id) {
    throw new HttpError(409, "RESOLUTION_REFERENCE_MISMATCH", "The requested resolution is not the complaint's current evidence record.");
  }
  if (complaint.status !== "Resolved") {
    throw new HttpError(409, "COMPLAINT_NOT_AWAITING_RESPONSE", "Citizen response is only available while the complaint is resolved.");
  }
  if (input.supportingPhotoUrl) {
    await requireUploadedFile(input.supportingPhotoUrl, requestOrigin, "Supporting photograph");
    const filename = parseUploadReference(input.supportingPhotoUrl, requestOrigin);
    const ownedAsset = await UploadedAsset.findOne({
      filename,
      ownerId: authenticatedUser.id,
    }).select("_id").lean();
    if (!ownedAsset) {
      throw new HttpError(422, "INVALID_EVIDENCE_REFERENCE", "Supporting evidence must be uploaded by the authenticated citizen.");
    }
  }
  const action = input.action === "confirm" ? "CitizenConfirmed" : "CitizenDisputed";
  const nextVerificationStatus = input.action === "confirm"
    ? "Confirmed by Citizen"
    : "Reopened by Citizen";
  const nextStatus = input.action === "confirm" ? "Resolved" : "Reopened";
  const now = new Date();
  const summary = input.action === "confirm"
    ? "Citizen confirmed the submitted resolution."
    : `Citizen disputed the resolution: ${input.feedback ?? input.reason}`;
  const auditEvent = createAuditEvent(
    action,
    now,
    "Citizen",
    summary,
    linkedResolution.currentVersion,
    input.supportingPhotoUrl,
    authenticatedUser
  );
  const resolution = await ResolutionEvidence.findOneAndUpdate(
    {
      id: linkedResolution.id,
      complaintId: String(complaint._id),
      currentVersion: linkedResolution.currentVersion,
      verificationStatus: { $in: ["Awaiting Citizen Verification", "Discrepancy Flagged for Human Review"] },
    },
    {
      $set: {
        verificationStatus: nextVerificationStatus,
        citizenFeedback: input.action === "confirm" ? input.feedback : input.reason,
        citizenRespondedAt: now,
      },
      $push: { auditHistory: auditEvent },
    },
    { new: true, runValidators: true }
  );
  if (!resolution) {
    throw new HttpError(409, "RESOLUTION_ALREADY_REVIEWED", "This resolution has already received a citizen response.");
  }

  const updatedComplaint = await Complaint.findOneAndUpdate(
    {
      _id: complaint._id,
      resolutionEvidenceId: linkedResolution.id,
      status: "Resolved",
    },
    {
      $set: { status: nextStatus, updatedAt: now },
      $push: {
        timeline: createComplaintTimelineEvent(
          now,
          nextStatus,
          "Resolved",
          "Citizen",
          summary,
          authenticatedUser
        ),
      },
    },
    { new: true, runValidators: true }
  );
  if (!updatedComplaint) {
    throw new HttpError(409, "COMPLAINT_CHANGED", "The citizen response was recorded, but the complaint status changed concurrently. An operator must reconcile the status.");
  }
  return toResolutionResponse(resolution);
}

async function verifyResolution(complaintId, resolutionId, input, requestOrigin, authenticatedUser = null) {
  return recordCitizenAction(
    complaintId,
    resolutionId,
    input,
    requestOrigin,
    authenticatedUser
  );
}

async function verifyLatestResolution(complaintId, input, requestOrigin, authenticatedUser = null) {
  return recordCitizenAction(complaintId, null, input, requestOrigin, authenticatedUser);
}

async function disputeResolution(complaintId, input, requestOrigin, authenticatedUser = null) {
  return recordCitizenAction(
    complaintId,
    null,
    { ...input, action: "reopen", feedback: input.reason },
    requestOrigin,
    authenticatedUser
  );
}

module.exports = {
  getResolution,
  submitResolution,
  verifyResolution,
  verifyLatestResolution,
  disputeResolution,
  evaluateDiscrepancies,
  parseUploadReference,
  snapshotVersion,
};
