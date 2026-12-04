const test = require("node:test");
const assert = require("node:assert/strict");
const {
  evaluateDiscrepancies,
  parseUploadReference,
  snapshotVersion,
} = require("../src/services/resolutionService");
const ResolutionEvidence = require("../src/models/ResolutionEvidence");

const complaint = {
  id: "complaint-1",
  photoUrls: ["/uploads/original.jpg"],
  location: {
    landmarkOrAddress: "Near the bus stop",
    jurisdictionStatus: "Moodabidri TMC (Historical Ward Reference)",
  },
};

test("resolution evidence checker flags missing coordinates and mismatched location", () => {
  const issues = evaluateDiscrepancies(
    complaint,
    {
      resolutionPhotoUrl: "/uploads/resolution.jpg",
      resolutionPhotoAlt: "Repaired road",
      resolutionLocationLabel: "Different street",
      resolutionCoordinates: null,
      officerSummary: "Road surface repaired and inspected.",
    },
    new Date("2026-01-01T00:00:00Z")
  );
  assert.deepEqual(issues.map((issue) => issue.field), ["Location", "Location"]);
  assert.ok(issues.every((issue) => issue.requiresHumanReview === true));
});

test("resolution checker requests human verification for non-TMC scope and missing originals", () => {
  const issues = evaluateDiscrepancies(
    {
      ...complaint,
      photoUrls: [],
      location: {
        ...complaint.location,
        jurisdictionStatus: "Jurisdiction verification required",
      },
    },
    {
      resolutionPhotoUrl: "/uploads/resolution.jpg",
      resolutionPhotoAlt: "Work completed",
      resolutionLocationLabel: "Near the bus stop",
      resolutionCoordinates: { lat: 13, lng: 75 },
      officerSummary: "Work was completed at the reported location.",
    },
    new Date("2026-01-01T00:00:00Z")
  );
  assert.deepEqual(issues.map((issue) => issue.field), ["Scope", "Evidence Clarity"]);
});

test("resolution checker flags supplied original photos whose references are unavailable", () => {
  const issues = evaluateDiscrepancies(
    complaint,
    {
      resolutionPhotoUrl: "/uploads/resolution.jpg",
      resolutionPhotoAlt: "Repair evidence",
      resolutionLocationLabel: "Near the bus stop",
      resolutionCoordinates: { lat: 13, lng: 75 },
      officerSummary: "Road surface repair was completed.",
    },
    new Date("2026-01-01T00:00:00Z"),
    [complaint.photoUrls[0]]
  );
  assert.ok(issues.some((issue) => issue.field === "Evidence Clarity"));
});

test("evidence references accept only uploaded image paths from the API origin", () => {
  const fileName = "123e4567-e89b-42d3-a456-426614174000.jpg";
  assert.equal(
    parseUploadReference(`http://localhost:4000/uploads/${fileName}`, "http://localhost:4000"),
    fileName
  );
  assert.throws(
    () => parseUploadReference("https://example.com/uploads/missing.jpg", "http://localhost:4000"),
    { code: "INVALID_EVIDENCE_REFERENCE" }
  );
  assert.throws(
    () => parseUploadReference("/uploads/../private.jpg", "http://localhost:4000"),
    { code: "INVALID_EVIDENCE_REFERENCE" }
  );
});

test("previous resolution snapshots retain the response and evidence metadata", () => {
  const submittedAt = new Date("2026-01-01T00:00:00Z");
  const respondedAt = new Date("2026-01-02T00:00:00Z");
  const snapshot = snapshotVersion({
    currentVersion: 2,
    resolutionPhotoUrl: "/uploads/resolution.jpg",
    resolutionPhotoAlt: "Repair evidence",
    resolutionLocationLabel: "Main Road",
    resolutionCoordinates: { lat: 13, lng: 75 },
    submittedAt,
    officerSummary: "Road repair completed.",
    verificationStatus: "Reopened by Citizen",
    citizenFeedback: "The pothole is still present.",
    citizenRespondedAt: respondedAt,
  });
  assert.equal(snapshot.versionNumber, 2);
  assert.equal(snapshot.submittedAt, submittedAt);
  assert.equal(snapshot.citizenRespondedAt, respondedAt);
  assert.equal(snapshot.citizenFeedback, "The pothole is still present.");
});

test("resolution model validates original photo and action audit records", async () => {
  const timestamp = new Date("2026-01-01T00:00:00Z");
  const resolution = new ResolutionEvidence({
    id: "resolution-1",
    complaintId: "complaint-1",
    verificationLabel: "Synthetic demonstration data",
    originalPhotoUrl: "/uploads/original.jpg",
    originalPhotoAlt: "Original road photo",
    originalPhotos: [{
      url: "/uploads/original.jpg",
      altText: "Original road photo",
      recordedAt: timestamp,
    }],
    resolutionPhotoUrl: "/uploads/resolution.jpg",
    resolutionPhotoAlt: "Repaired road",
    originalLocationLabel: "Main Road",
    submittedAt: timestamp,
    officerSummary: "The road surface was repaired.",
    auditHistory: [{
      id: "event-1",
      action: "ResolutionSubmitted",
      timestamp,
      actorRole: "Municipal Officer",
      actorLabel: "Municipal officer (unverified demo actor)",
      actorId: null,
      actorIdentityStatus: "Unverified",
      summary: "Submitted evidence.",
      versionNumber: 1,
    }],
  });
  await resolution.validate();
  assert.equal(resolution.auditHistory[0].actorIdentityStatus, "Unverified");
});
