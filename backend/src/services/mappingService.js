function toIso(value) {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function toComplaintResponse(doc) {
  if (!doc) return null;
  const value = typeof doc.toObject === "function" ? doc.toObject() : doc;
  return {
    id: String(value._id || value.id),
    referenceNumber: value.referenceNumber,
    isSyntheticDemo: value.isSyntheticDemo,
    verificationLabel: value.verificationLabel,
    title: value.title,
    description: value.description,
    categoryId: value.categoryId,
    status: value.status,
    severity: value.severity,
    officerPriority: value.officerPriority ?? null,
    officerCategoryId: value.officerCategoryId ?? null,
    assignedServiceGroup: value.assignedServiceGroup ?? null,
    location: value.location,
    photoUrls: value.photoUrls || [],
    photoAlts: value.photoAlts || [],
    submittedAt: toIso(value.submittedAt),
    updatedAt: toIso(value.updatedAt),
    slaTargetHours: value.slaTargetHours,
    slaPolicyStatus: value.slaPolicyStatus,
    timeline: (value.timeline || []).map((event) => ({ ...event, timestamp: toIso(event.timestamp) })),
    aiAnalysisId: value.aiAnalysisId ?? null,
    resolutionEvidenceId: value.resolutionEvidenceId ?? null,
    reporterLabel: value.reporterLabel,
  };
}

function toAnalysisResponse(doc) {
  if (!doc) return null;
  const value = typeof doc.toObject === "function" ? doc.toObject() : doc;
  return {
    id: value.id,
    complaintId: value.complaintId,
    analysisType: value.analysisType || "rule_based_demo",
    isSyntheticDemo: value.isSyntheticDemo,
    verificationLabel: value.verificationLabel,
    disclaimer: value.disclaimer,
    analysisStatus: value.analysisStatus,
    suggestedCategoryId: value.suggestedCategoryId ?? null,
    categoryExplanation: value.categoryExplanation,
    suggestedSeverity: value.suggestedSeverity ?? null,
    priorityExplanation: value.priorityExplanation,
    extractedInfo: value.extractedInfo || [],
    evidenceSummary: value.evidenceSummary,
    confidence: value.confidence ?? null,
    uncertainOrMissingInfo: value.uncertainOrMissingInfo || [],
    suggestedServiceGroup: value.suggestedServiceGroup ?? null,
    humanReviewStatus: value.humanReviewStatus,
    officerCategoryOverrideId: value.officerCategoryOverrideId ?? null,
    officerReviewedAt: value.officerReviewedAt ? toIso(value.officerReviewedAt) : null,
    generatedAt: toIso(value.generatedAt),
    ...(value.officerReviewNote === undefined ? {} : { officerReviewNote: value.officerReviewNote }),
  };
}

function toResolutionResponse(doc) {
  if (!doc) return null;
  const value = typeof doc.toObject === "function" ? doc.toObject() : doc;
  return {
    id: value.id,
    complaintId: value.complaintId,
    isSyntheticDemo: value.isSyntheticDemo,
    verificationLabel: value.verificationLabel,
    originalPhotoUrl: value.originalPhotoUrl,
    originalPhotoAlt: value.originalPhotoAlt,
    resolutionPhotoUrl: value.resolutionPhotoUrl,
    resolutionPhotoAlt: value.resolutionPhotoAlt,
    originalLocationLabel: value.originalLocationLabel,
    resolutionLocationLabel: value.resolutionLocationLabel ?? null,
    resolutionCoordinates: value.resolutionCoordinates ?? null,
    submittedAt: toIso(value.submittedAt),
    officerSummary: value.officerSummary,
    verificationStatus: value.verificationStatus,
    discrepancies: value.discrepancies || [],
    ...(value.citizenFeedback === undefined ? {} : { citizenFeedback: value.citizenFeedback }),
    ...(value.citizenRespondedAt ? { citizenRespondedAt: toIso(value.citizenRespondedAt) } : {}),
  };
}

function toNotificationResponse(doc) {
  const value = typeof doc.toObject === "function" ? doc.toObject() : doc;
  return {
    id: value.id,
    complaintId: value.complaintId,
    referenceNumber: value.referenceNumber,
    title: value.title,
    message: value.message,
    createdAt: toIso(value.createdAt),
    read: value.read,
    isSyntheticDemo: value.isSyntheticDemo,
  };
}

module.exports = { toComplaintResponse, toAnalysisResponse, toResolutionResponse, toNotificationResponse };
