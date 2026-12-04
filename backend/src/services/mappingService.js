function toIso(value) {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function toComplaintResponse(doc) {
  if (!doc) return null;
  const value = typeof doc.toObject === "function" ? doc.toObject() : doc;
  const reporterAccount = value.reporterUserId;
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
    timeline: (value.timeline || []).map((event) => ({
      ...event,
      timestamp: toIso(event.timestamp),
      ...(event.previousStatus === undefined ? {} : { previousStatus: event.previousStatus }),
    })),
    aiAnalysisId: value.aiAnalysisId ?? null,
    resolutionEvidenceId: value.resolutionEvidenceId ?? null,
    reporterLabel:
      reporterAccount && typeof reporterAccount === "object" && reporterAccount.email
        ? reporterAccount.email
        : value.reporterLabel,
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
    categoryConfidenceScore: value.categoryConfidenceScore ?? null,
    alternativeCategoryId: value.alternativeCategoryId ?? null,
    alternativeCategoryConfidenceScore: value.alternativeCategoryConfidenceScore ?? null,
    categoryExplanation: value.categoryExplanation,
    suggestedSeverity: value.suggestedSeverity ?? null,
    severityConfidenceScore: value.severityConfidenceScore ?? null,
    priorityExplanation: value.priorityExplanation,
    urgencyIndicators: value.urgencyIndicators || [],
    severityDimensions: value.severityDimensions || [],
    affectedPeopleMentioned: value.affectedPeopleMentioned ?? null,
    clarificationQuestions: value.clarificationQuestions || [],
    missingInformation: value.missingInformation || [],
    relatedComplaints: value.relatedComplaints || [],
    explainability: value.explainability ?? null,
    extractedInfo: value.extractedInfo || [],
    evidenceSummary: value.evidenceSummary,
    confidence: value.confidence ?? null,
    uncertainOrMissingInfo: value.uncertainOrMissingInfo || [],
    suggestedServiceGroup: value.suggestedServiceGroup ?? null,
    humanReviewStatus: value.humanReviewStatus,
    officerCategoryOverrideId: value.officerCategoryOverrideId ?? null,
    officerSeverityOverride: value.officerSeverityOverride ?? null,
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
    currentVersion: value.currentVersion ?? 1,
    originalPhotos: (value.originalPhotos || []).map((photo) => ({
      url: photo.url,
      altText: photo.altText,
      recordedAt: toIso(photo.recordedAt),
    })),
    previousVersions: (value.previousVersions || []).map((version) => ({
      versionNumber: version.versionNumber,
      resolutionPhotoUrl: version.resolutionPhotoUrl,
      resolutionPhotoAlt: version.resolutionPhotoAlt,
      resolutionLocationLabel: version.resolutionLocationLabel ?? null,
      resolutionCoordinates: version.resolutionCoordinates ?? null,
      submittedAt: toIso(version.submittedAt),
      officerSummary: version.officerSummary,
      verificationStatus: version.verificationStatus,
      ...(version.citizenFeedback === undefined ? {} : { citizenFeedback: version.citizenFeedback }),
      ...(version.citizenRespondedAt ? { citizenRespondedAt: toIso(version.citizenRespondedAt) } : {}),
    })),
    auditHistory: (value.auditHistory || []).map((event) => ({
      id: event.id,
      action: event.action,
      timestamp: toIso(event.timestamp),
      actorRole: event.actorRole,
      actorLabel: event.actorLabel,
      actorId: event.actorId ?? null,
      actorIdentityStatus: event.actorIdentityStatus || "Unverified",
      summary: event.summary,
      versionNumber: event.versionNumber,
      ...(event.supportingPhotoUrl ? { supportingPhotoUrl: event.supportingPhotoUrl } : {}),
    })),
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
