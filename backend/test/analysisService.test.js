const test = require("node:test");
const assert = require("node:assert/strict");
const { analyzeComplaint } = require("../src/services/analysisService");

function complaint(overrides = {}) {
  return {
    id: "complaint-1",
    title: "Blocked drain near the school",
    description: "The drain has been blocked since yesterday and affects pedestrians.",
    categoryId: "cat-roads-footpaths",
    severity: "Moderate",
    photoUrls: [],
    location: {
      landmarkOrAddress: "School road",
      localityDisplayLabel: "Moodabidri",
      coordinates: null,
      jurisdictionStatus: "Moodabidri TMC (Historical Ward Reference)",
    },
    ...overrides,
  };
}

test("analysis suggests the unique matching category and reports no image analysis", () => {
  const result = analyzeComplaint(complaint(), "analysis-1", new Date("2026-01-01T00:00:00Z"));
  assert.equal(result.suggestedCategoryId, "cat-drainage-stormwater");
  assert.equal(result.suggestedSeverity, "High");
  assert.equal(result.humanReviewStatus, "Pending Officer Review");
  assert.equal(result.confidence, null);
  assert.match(result.evidenceSummary, /Image contents are not analyzed/);
});

test("ambiguous categories and outside-jurisdiction reports require human review", () => {
  const result = analyzeComplaint(complaint({
    title: "Road and drain issue",
    description: "A road surface and drain issue near the junction, no further details are available.",
    location: {
      landmarkOrAddress: "",
      localityDisplayLabel: "Planning area",
      coordinates: null,
      jurisdictionStatus: "Jurisdiction verification required",
    },
  }));
  assert.equal(result.analysisStatus, "Requires Review");
  assert.equal(result.suggestedCategoryId, "cat-roads-footpaths");
  assert.ok(result.uncertainOrMissingInfo.some((item) => item.includes("jurisdiction")));
});
