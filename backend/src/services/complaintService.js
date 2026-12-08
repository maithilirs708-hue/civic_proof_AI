const { randomUUID, randomBytes } = require("node:crypto");
const Complaint = require("../models/Complaint");
const AIAnalysis = require("../models/AIAnalysis");
const Notification = require("../models/Notification");
const { analyzeComplaintSafely } = require("./analysisService");
const { toComplaintResponse, toAnalysisResponse, toNotificationResponse } = require("./mappingService");
const { CATEGORIES } = require("./analysisService");
const { HttpError } = require("../utils/httpError");

const SLA_HOURS = {
  "cat-roads-footpaths": 72,
  "cat-drainage-stormwater": 48,
  "cat-solid-waste": 24,
  "cat-water-supply": 36,
  "cat-street-lighting": 48,
  "cat-public-sanitation": 24,
  "cat-parks-public-spaces": 96,
  "cat-public-infrastructure": 72,
  "cat-other-civic-issues": 72,
};

function isJurisdictionVerified(status) {
  return status === "Jurisdiction verified";
}

const STATUS_TRANSITIONS = {
  Submitted: ["Under Review"],
  "Under Review": ["Assigned", "In Progress"],
  Assigned: ["In Progress"],
  "In Progress": [],
  Reopened: ["In Progress"],
  Resolved: [],
};

function referenceNumber() {
  const date = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  return `CP-KA-${date}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function createComplaint(input, authenticatedUser = null) {
  if (!authenticatedUser) {
    throw new HttpError(401, "AUTHENTICATION_REQUIRED", "Sign in to submit a complaint.");
  }
  if (authenticatedUser.role !== "Citizen") {
    throw new HttpError(403, "FORBIDDEN", "Only citizen accounts can submit complaints.");
  }
  if (!CATEGORIES[input.categoryId]) {
    throw new HttpError(400, "INVALID_CATEGORY", "Select a supported service category.");
  }
  const now = new Date();
  const complaintDoc = await Complaint.create({
    ...input,
    photoAlts: input.photoAlts.length
      ? input.photoAlts
      : input.photoUrls.map((_url, index) => `Complaint photo ${index + 1}`),
    referenceNumber: referenceNumber(),
    isSyntheticDemo: false,
    verificationLabel: "Awaiting verification",
    status: "Submitted",
    officerPriority: null,
    officerCategoryId: null,
    assignedServiceGroup: null,
    submittedAt: now,
    updatedAt: now,
    slaTargetHours: SLA_HOURS[input.categoryId],
    slaPolicyStatus: "Configurable demonstration target",
    reporterLabel: authenticatedUser
      ? "Authenticated citizen"
      : input.reporterLabel || "Anonymous citizen",
    reporterUserId: authenticatedUser?.id ?? null,
    timeline: [{
      id: randomUUID(),
      timestamp: now,
      status: "Submitted",
      actorRole: "Citizen",
      actorLabel: authenticatedUser ? "Authenticated citizen" : input.reporterLabel || "Citizen",
      actorId: authenticatedUser?.id ?? null,
      actorIdentityStatus: authenticatedUser ? "Verified" : "Unverified",
      summary: "Complaint submitted.",
    }],
  });
  const complaint = toComplaintResponse(complaintDoc);
  const analysisId = `ai-${randomUUID()}`;
  const analysisCandidates = await findAnalysisCandidates(complaintDoc._id);
  const analysis = analyzeComplaintSafely(
    complaint,
    analysisId,
    now,
    analysisCandidates
  );
  await AIAnalysis.create({
    ...analysis,
    complaintId: complaint.id,
    ownerId: authenticatedUser?.id ?? null,
    generatedAt: now,
    officerReviewedAt: null,
  });
  complaintDoc.aiAnalysisId = analysisId;
  complaintDoc.timeline.push({
    id: randomUUID(),
    timestamp: now,
    status: complaintDoc.status,
    actorRole: "System",
    actorLabel: "Rule-based demo analysis",
    summary:
      analysis.analysisStatus === "Failed"
        ? "Rule-based analysis failed; manual officer review is required."
        : "Rule-based advisory analysis was generated and saved. Complaint text and metadata only; image contents were not analyzed.",
  });
  await complaintDoc.save();
  await Notification.create({
    id: randomUUID(),
    complaintId: complaint.id,
    ownerId: authenticatedUser?.id ?? null,
    referenceNumber: complaint.referenceNumber,
    title: "Complaint received",
    message: `Your report ${complaint.referenceNumber} has been submitted for review.`,
    createdAt: now,
    read: false,
    isSyntheticDemo: true,
  });
  await complaintDoc.populate("reporterUserId", "email");
  return toComplaintResponse(complaintDoc);
}

async function listComplaints(query = {}, authenticatedUser = null) {
  const filter = {};
  if (authenticatedUser?.role === "Citizen") {
    filter.reporterUserId = authenticatedUser.id;
  }
  if (query.status) filter.status = query.status;
  if (query.categoryId) filter.categoryId = query.categoryId;
  if (query.severity) filter.severity = query.severity;
  if (query.wardNumber) filter["location.wardNumber"] = Number(query.wardNumber);
  if (query.search) {
    const safeSearch = new RegExp(escapeRegex(query.search.slice(0, 100)), "i");
    filter.$or = [{ title: safeSearch }, { description: safeSearch }, { referenceNumber: safeSearch }];
  }
  const limit = Math.min(Math.max(Number.parseInt(query.limit || "100", 10) || 100, 1), 200);
  const skip = Math.max(Number.parseInt(query.skip || "0", 10) || 0, 0);
  const docs = await Complaint.find(filter)
    .populate("reporterUserId", "email")
    .sort({ submittedAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();
  return docs.map(toComplaintResponse);
}

async function getComplaint(id) {
  const doc = await Complaint.findById(id);
  if (!doc) throw new HttpError(404, "COMPLAINT_NOT_FOUND", "Complaint was not found.");
  return doc;
}

async function getComplaintResponse(id) {
  const doc = await Complaint.findById(id).populate("reporterUserId", "email");
  if (!doc) throw new HttpError(404, "COMPLAINT_NOT_FOUND", "Complaint was not found.");
  return toComplaintResponse(doc);
}

async function updateComplaint(id, input, authenticatedUser = null) {
  const doc = await getComplaint(id);
  const previousStatus = doc.status;
  if (input.status && input.status !== doc.status) {
    assertStatusTransition(doc, input.status, input.assignedServiceGroup);
  }
  if (input.officerCategoryId && !CATEGORIES[input.officerCategoryId]) {
    throw new HttpError(400, "INVALID_CATEGORY", "Select a supported service category.");
  }
  const now = new Date();
  if (input.status) doc.status = input.status;
  if (Object.hasOwn(input, "assignedServiceGroup")) doc.assignedServiceGroup = input.assignedServiceGroup;
  if (Object.hasOwn(input, "officerPriority")) doc.officerPriority = input.officerPriority;
  if (Object.hasOwn(input, "officerCategoryId")) doc.officerCategoryId = input.officerCategoryId;
  if (Object.hasOwn(input, "jurisdictionStatus")) {
    doc.location.jurisdictionStatus = input.jurisdictionStatus;
  }
  if (Object.hasOwn(input, "jurisdictionMessage")) {
    doc.location.jurisdictionMessage = input.jurisdictionMessage;
  }
  doc.updatedAt = now;
  doc.timeline.push({
    id: randomUUID(),
    timestamp: now,
    status: doc.status,
    ...(doc.status === previousStatus ? {} : { previousStatus }),
    actorRole: "Municipal Officer",
    actorLabel: authenticatedUser ? "Verified municipal officer" : "Municipal officer (unverified demo actor)",
    actorId: authenticatedUser?.id ?? null,
    actorIdentityStatus: authenticatedUser ? "Verified" : "Unverified",
    summary: input.note || `Complaint updated${input.status ? ` to ${input.status}` : ""}${input.jurisdictionStatus ? `; jurisdiction set to ${input.jurisdictionStatus}` : ""}.`,
  });
  await doc.save();
  await Notification.create({
    id: randomUUID(),
    complaintId: String(doc._id),
    ownerId: doc.reporterUserId ?? null,
    referenceNumber: doc.referenceNumber,
    title: "Complaint status updated",
    message: input.note || `Your complaint is now ${doc.status}.`,
    createdAt: now,
    read: false,
    isSyntheticDemo: true,
  });
  return toComplaintResponse(doc);
}

function analysisResponseForUser(analysis, authenticatedUser) {
  const response = toAnalysisResponse(analysis);
  if (response && authenticatedUser?.role === "Citizen") {
    return { ...response, relatedComplaints: [] };
  }
  return response;
}

async function getAnalysis(id, authenticatedUser = null) {
  const complaint = await getComplaint(id);
  const analysis = await AIAnalysis.findOne({ complaintId: String(complaint._id) }).lean();
  return analysisResponseForUser(analysis, authenticatedUser);
}

async function reviewAnalysis(analysisId, input, authenticatedUser = null) {
  const analysis = await AIAnalysis.findOne({ id: analysisId });
  if (!analysis) throw new HttpError(404, "ANALYSIS_NOT_FOUND", "Analysis was not found.");
  if (input.officerCategoryOverrideId && !CATEGORIES[input.officerCategoryOverrideId]) {
    throw new HttpError(400, "INVALID_CATEGORY", "Select a supported service category.");
  }
  const now = new Date();
  analysis.humanReviewStatus = input.reviewStatus;
  if (Object.hasOwn(input, "officerCategoryOverrideId")) {
    analysis.officerCategoryOverrideId = input.officerCategoryOverrideId;
  }
  if (Object.hasOwn(input, "officerSeverityOverride")) {
    analysis.officerSeverityOverride = input.officerSeverityOverride;
  }
  if (input.note !== undefined) analysis.officerReviewNote = input.note;
  analysis.officerReviewedAt = now;
  await analysis.save();
  const complaint = await Complaint.findById(analysis.complaintId);
  if (complaint) {
    complaint.updatedAt = now;
    complaint.timeline.push({
      id: randomUUID(),
      timestamp: now,
      status: complaint.status,
      actorRole: "Municipal Officer",
      actorLabel: authenticatedUser ? "Verified municipal officer" : "Municipal officer (unverified demo actor)",
      actorId: authenticatedUser?.id ?? null,
      actorIdentityStatus: authenticatedUser ? "Verified" : "Unverified",
      summary: input.note || `Analysis ${input.reviewStatus.toLowerCase()}.`,
    });
    await complaint.save();
  }
  return toAnalysisResponse(analysis);
}

async function listNotifications(authenticatedUser = null) {
  const filter =
    authenticatedUser?.role === "Citizen"
      ? { ownerId: authenticatedUser.id }
      : {};
  const docs = await Notification.find(filter).sort({ createdAt: -1 }).limit(200).lean();
  return docs.map(toNotificationResponse);
}

async function getComplaintByReference(referenceId, authenticatedUser = null) {
  const filter = { referenceNumber: referenceId };
  if (authenticatedUser?.role === "Citizen") {
    filter.reporterUserId = authenticatedUser.id;
  }
  const doc = await Complaint.findOne(filter).populate("reporterUserId", "email");
  if (!doc) throw new HttpError(404, "COMPLAINT_NOT_FOUND", "Complaint was not found.");
  return toComplaintResponse(doc);
}

async function analyzeComplaintRecord(id, authenticatedUser = null) {
  const complaintDoc = await getComplaint(id);
  const complaint = toComplaintResponse(complaintDoc);
  const existing = await AIAnalysis.findOne({ complaintId: id }).lean();
  if (existing) return analysisResponseForUser(existing, authenticatedUser);
  const now = new Date();
  const analysisCandidates = await findAnalysisCandidates(complaintDoc._id);
  const analysis = analyzeComplaintSafely(
    complaint,
    `ai-${randomUUID()}`,
    now,
    analysisCandidates
  );
  await AIAnalysis.create({
    ...analysis,
    complaintId: complaint.id,
    generatedAt: now,
    officerReviewedAt: null,
  });
  complaintDoc.aiAnalysisId = analysis.id;
  complaintDoc.updatedAt = now;
  complaintDoc.timeline.push({
    id: randomUUID(),
    timestamp: now,
    status: complaintDoc.status,
    actorRole: "System",
    actorLabel: "Rule-based demo analysis",
    summary: analysis.analysisStatus === "Failed"
      ? "Rule-based analysis failed; manual officer review is required."
      : "Advisory rule-based demo analysis completed.",
  });
  await complaintDoc.save();
  return analysisResponseForUser(analysis, authenticatedUser);
}

async function findAnalysisCandidates(complaintId) {
  const docs = await Complaint.find({ _id: { $ne: complaintId } })
    .sort({ submittedAt: -1 })
    .limit(100)
    .lean();
  return docs.map(toComplaintResponse);
}

async function getTimeline(id) {
  const complaint = await getComplaint(id);
  return complaint.timeline
    .map((event) => ({
      id: event.id,
      timestamp: event.timestamp instanceof Date ? event.timestamp.toISOString() : event.timestamp,
      status: event.status,
      ...(event.previousStatus === undefined ? {} : { previousStatus: event.previousStatus }),
      actorRole: event.actorRole,
      actorLabel: event.actorLabel,
      actorId: event.actorId ?? null,
      actorIdentityStatus: event.actorIdentityStatus || "Unverified",
      summary: event.summary,
    }))
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
}

async function updateStatus(id, input, authenticatedUser = null) {
  const doc = await getComplaint(id);
  const status = input.status;
  const previousStatus = doc.status;
  assertStatusTransition(doc, status);
  const now = new Date();
  doc.status = status;
  doc.updatedAt = now;
  doc.timeline.push({
    id: randomUUID(),
    timestamp: now,
    status,
    ...(status === previousStatus ? {} : { previousStatus }),
    actorRole: "Municipal Officer",
    actorLabel: authenticatedUser ? "Verified municipal officer" : "Municipal officer (unverified demo actor)",
    actorId: authenticatedUser?.id ?? null,
    actorIdentityStatus: authenticatedUser ? "Verified" : "Unverified",
    summary: input.note?.trim() || `Complaint moved to ${status}.`,
  });
  await doc.save();
  return toComplaintResponse(doc);
}

function assertStatusTransition(doc, status, nextServiceGroup = doc.assignedServiceGroup) {
  if (!STATUS_TRANSITIONS[doc.status]?.includes(status)) {
    throw new HttpError(
      409,
      "INVALID_STATUS_TRANSITION",
      `Cannot move complaint from ${doc.status} to ${status}.`
    );
  }
  if (status === "Assigned" && !nextServiceGroup) {
    throw new HttpError(
      400,
      "SERVICE_GROUP_REQUIRED",
      "Assign a service group before moving the complaint to Assigned."
    );
  }
  if (
    status === "Assigned" &&
    !isJurisdictionVerified(doc.location.jurisdictionStatus)
  ) {
    throw new HttpError(
      409,
      "JURISDICTION_REVIEW_REQUIRED",
      "Jurisdiction must be verified before assigning this complaint."
    );
  }
  if (status === "Resolved" && !doc.resolutionEvidenceId) {
    throw new HttpError(
      409,
      "RESOLUTION_REQUIRED",
      "Resolution evidence is required before resolving a complaint."
    );
  }
}

async function addRemarks(id, input, authenticatedUser = null) {
  if (!input.remark || typeof input.remark !== "string" || input.remark.trim().length < 1) {
    throw new HttpError(400, "VALIDATION_ERROR", "Remark is required.");
  }
  const doc = await getComplaint(id);
  const now = new Date();
  doc.updatedAt = now;
  doc.timeline.push({
    id: randomUUID(),
    timestamp: now,
    status: doc.status,
    actorRole: "Municipal Officer",
    actorLabel: authenticatedUser ? "Verified municipal officer" : "Municipal officer (unverified demo actor)",
    actorId: authenticatedUser?.id ?? null,
    actorIdentityStatus: authenticatedUser ? "Verified" : "Unverified",
    summary: input.remark.trim(),
  });
  await doc.save();
  return toComplaintResponse(doc);
}

module.exports = {
  createComplaint,
  listComplaints,
  getComplaint,
  getComplaintResponse,
  updateComplaint,
  getAnalysis,
  reviewAnalysis,
  listNotifications,
  getComplaintByReference,
  analyzeComplaint: analyzeComplaintRecord,
  getTimeline,
  updateStatus,
  addRemarks,
};
