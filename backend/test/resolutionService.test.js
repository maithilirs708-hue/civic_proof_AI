const test = require("node:test");
const assert = require("node:assert/strict");
const { evaluateDiscrepancies } = require("../src/services/resolutionService");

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
