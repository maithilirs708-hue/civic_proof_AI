const test = require("node:test");
const assert = require("node:assert/strict");
const {
  analyzeComplaint,
  analyzeComplaintSafely,
  findRelatedComplaints,
} = require("../src/services/analysisService");

function complaint(overrides = {}) {
  return {
    id: "complaint-1",
    referenceNumber: "CP-MDB-TEST-000001",
    title: "Blocked drain near the school",
    description: "The drain has been blocked since yesterday and affects pedestrians.",
    categoryId: "cat-roads-footpaths",
    severity: "Moderate",
    photoUrls: [],
    photoAlts: [],
    location: {
      landmarkOrAddress: "School road",
      localityDisplayLabel: "Moodabidri",
      coordinates: null,
      jurisdictionStatus: "Moodabidri TMC (Historical Ward Reference)",
    },
    ...overrides,
  };
}

test("classifies supported civic service categories from complaint text", () => {
  const examples = [
    ["Potholes on road", "Several potholes damage the road surface.", "cat-roads-footpaths"],
    ["Street lamp is unlit", "The streetlight has not worked since yesterday.", "cat-street-lighting"],
    ["No water supply", "There is no water supply to nearby homes.", "cat-water-supply"],
    ["Blocked storm drain", "A stormwater drain is overflowing.", "cat-drainage-stormwater"],
    ["Garbage missed", "Uncollected garbage is overflowing from a public bin.", "cat-solid-waste"],
    ["Sewage near public toilet", "Wastewater and sewage are leaking near the public toilet.", "cat-public-sanitation"],
    ["Broken park bench", "A damaged bench in the public park needs repair.", "cat-parks-public-spaces"],
    ["Damaged bus shelter", "The public bus shelter railing is broken.", "cat-public-infrastructure"],
    ["Exposed public wire", "A live wire is exposed near the civic path.", "cat-public-infrastructure"],
    ["Unclassified civic concern", "Noise from a municipal event continues after 10 pm.", "cat-other-civic-issues"],
  ];

  for (const [title, description, expectedCategory] of examples) {
    const result = analyzeComplaint(
      complaint({ title, description, categoryId: "cat-other-civic-issues" })
    );
    assert.equal(result.suggestedCategoryId, expectedCategory, title);
    assert.ok(result.categoryConfidenceScore > 0);
    assert.equal(result.analysisType, "rule_based_demo");
    assert.match(result.disclaimer, /uncalibrated/);
  }
});

test("corrects a mismatched citizen category and retains it as an alternative", () => {
  const result = analyzeComplaint(complaint({
    title: "Street light is sparking",
    description: "A street lamp is sparking near the school and affects pedestrians.",
    categoryId: "cat-roads-footpaths",
  }));
  assert.equal(result.suggestedCategoryId, "cat-street-lighting");
  assert.equal(result.alternativeCategoryId, "cat-roads-footpaths");
  assert.match(result.categoryExplanation, /differs from the citizen-selected category/);
  assert.ok(result.explainability.influentialDetails.some((item) => item.field === "title"));
});

test("uses location and supplied supporting text without claiming image analysis", () => {
  const locationResult = analyzeComplaint(complaint({
    title: "Civic issue",
    description: "Please investigate this public issue near the junction.",
    categoryId: "cat-other-civic-issues",
    location: {
      landmarkOrAddress: "Beside the stormwater drain",
      localityDisplayLabel: "Moodabidri",
      coordinates: null,
      jurisdictionStatus: "Moodabidri TMC (Historical Ward Reference)",
    },
  }));
  assert.equal(locationResult.suggestedCategoryId, "cat-drainage-stormwater");
  assert.ok(locationResult.explainability.influentialDetails.some((item) => item.field === "location"));

  const supportingTextResult = analyzeComplaint(complaint({
    title: "Civic issue",
    description: "Please investigate this public issue near the junction.",
    categoryId: "cat-other-civic-issues",
    photoAlts: ["Streetlight pole is not working"],
  }));
  assert.equal(supportingTextResult.suggestedCategoryId, "cat-street-lighting");
  assert.match(supportingTextResult.evidenceSummary, /does not analyze image contents/);
});

test("ambiguous text remains provisional and requires officer review", () => {
  const result = analyzeComplaint(complaint({
    title: "Road drain problem",
    description: "A road and drain are blocked near the junction since yesterday.",
    categoryId: "cat-roads-footpaths",
    location: {
      landmarkOrAddress: "School junction",
      localityDisplayLabel: "Moodabidri",
      coordinates: null,
      jurisdictionStatus: "Moodabidri TMC (Historical Ward Reference)",
    },
  }));
  assert.equal(result.suggestedCategoryId, "cat-roads-footpaths");
  assert.equal(result.alternativeCategoryId, "cat-drainage-stormwater");
  assert.equal(result.analysisStatus, "Requires Review");
  assert.match(result.categoryExplanation, /more than one category/i);
});

test("explicit high-risk wording raises advisory urgency and shows indicator evidence", () => {
  const result = analyzeComplaint(complaint({
    title: "Live wire down by school",
    description: "A live wire is down and many residents could be at risk right now.",
    categoryId: "cat-public-infrastructure",
    severity: "Low",
  }));
  assert.equal(result.suggestedSeverity, "Critical");
  assert.equal(result.affectedPeopleMentioned, "many residents");
  assert.ok(result.severityConfidenceScore > 0);
  assert.ok(result.urgencyIndicators.some((item) => item.id === "publicSafetyRisk"));
  assert.ok(result.explainability.uncertain.some((item) => /cannot verify/i.test(item)));
});

test("combined infrastructure and public-impact signals raise urgency without inventing a count", () => {
  const result = analyzeComplaint(complaint({
    title: "Damaged road near the school",
    description: "The damaged road affects many residents and has continued for two days.",
    categoryId: "cat-roads-footpaths",
    severity: "Low",
  }));
  assert.equal(result.suggestedSeverity, "High");
  assert.equal(result.affectedPeopleMentioned, "many residents");
  assert.match(result.priorityExplanation, /multiple urgency dimensions/);
});

test("negated hazard wording does not escalate the advisory severity", () => {
  const result = analyzeComplaint(complaint({
    title: "Road condition report",
    description: "The road is not unsafe and no hazard or injury has been reported.",
    categoryId: "cat-roads-footpaths",
    severity: "Low",
  }));
  assert.equal(result.suggestedSeverity, "Low");
  assert.equal(result.severityConfidenceScore, 0.38);
});

test("avoids escalating context words and recognizes explicit service interruption", () => {
  const fireStation = analyzeComplaint(complaint({
    title: "Pothole outside fire station",
    description: "A pothole outside the fire station affects pedestrian access since yesterday.",
    categoryId: "cat-roads-footpaths",
    severity: "Low",
  }));
  assert.equal(fireStation.suggestedSeverity, "Medium");
  assert.ok(!fireStation.urgencyIndicators.some((item) => item.id === "publicSafetyRisk"));

  const routineDrain = analyzeComplaint(complaint({
    title: "Routine drain maintenance",
    description: "The drain is not blocked; no flooding or sewage overflow is present. Routine cleaning is requested since yesterday.",
    categoryId: "cat-drainage-stormwater",
    severity: "Low",
  }));
  assert.equal(routineDrain.suggestedSeverity, "Low");

  const unlitStreetlight = analyzeComplaint(complaint({
    title: "Streetlight is unlit",
    description: "The street lamp has remained unlit after dusk since yesterday.",
    categoryId: "cat-street-lighting",
    severity: "Low",
  }));
  assert.equal(unlitStreetlight.suggestedSeverity, "Medium");
  assert.ok(unlitStreetlight.urgencyIndicators.some((item) => item.id === "serviceDisruption"));

  const negatedPeople = analyzeComplaint(complaint({
    title: "Broken road repair request",
    description: "The broken road needs repair; not many residents are affected, and it has been open since yesterday.",
    categoryId: "cat-roads-footpaths",
    severity: "Low",
  }));
  assert.equal(negatedPeople.affectedPeopleMentioned, null);
  assert.equal(negatedPeople.suggestedSeverity, "Medium");
});

test("detects missing location, duration, impact, photo, and short-description details", () => {
  const result = analyzeComplaint(complaint({
    title: "",
    description: "",
    location: {
      landmarkOrAddress: "",
      localityDisplayLabel: "",
      coordinates: null,
      jurisdictionStatus: "Jurisdiction verification required",
    },
  }));
  const fields = result.missingInformation.map((item) => item.field);
  assert.ok(fields.includes("exactLocation"));
  assert.ok(fields.includes("nearbyLandmark"));
  assert.ok(fields.includes("duration"));
  assert.ok(fields.includes("impact"));
  assert.ok(fields.includes("supportingPhoto"));
  assert.ok(fields.includes("additionalDetails"));
  assert.ok(fields.includes("jurisdiction"));
  assert.equal(result.clarificationQuestions.length, fields.length);
});

test("reports possible related complaints with reasons without merging them", () => {
  const current = complaint({
    title: "Pothole outside the school",
    description: "A deep pothole on the road has affected pedestrians since yesterday.",
    categoryId: "cat-roads-footpaths",
  });
  const candidate = complaint({
    id: "complaint-2",
    referenceNumber: "CP-MDB-TEST-000002",
    title: "Road pothole near school",
    description: "Pothole affecting pedestrians near the school.",
    categoryId: "cat-roads-footpaths",
  });
  const matches = findRelatedComplaints(current, [current, candidate]);
  assert.equal(matches.length, 1);
  assert.equal(matches[0].referenceNumber, candidate.referenceNumber);
  assert.ok(matches[0].similarityScore >= 0.32);
  assert.match(matches[0].reason, /Shared wording/);
  const sharedWording = matches[0].reason.match(/Shared wording: ([^.]+)\./)?.[1] ?? "";
  assert.doesNotMatch(sharedWording, /\bthe\b|\bsynthetic\b/i);

  const result = analyzeComplaint(current, "analysis-related", new Date(), [candidate]);
  assert.deepEqual(result.relatedComplaints, matches);
  assert.equal(result.analysisStatus === "Failed", false);
  assert.ok(result.explainability.officerVerification.some((item) => /do not merge/i.test(item)));
});

test("empty text receives low-confidence Other classification and clarification questions", () => {
  const result = analyzeComplaint(complaint({
    title: "",
    description: "",
    categoryId: "",
  }));
  assert.equal(result.suggestedCategoryId, "cat-other-civic-issues");
  assert.ok(result.categoryConfidenceScore <= 0.3);
  assert.ok(result.clarificationQuestions.length > 0);
  assert.equal(result.analysisStatus, "Requires Review");
});

test("rejects malformed analysis input and invalid severity", () => {
  assert.throws(() => analyzeComplaint(null), TypeError);
  assert.throws(
    () => analyzeComplaint(complaint({ severity: "Emergency" })),
    /severity is invalid/
  );
});

test("analysis engine failures return an explicit failed advisory result", () => {
  const logs = [];
  const result = analyzeComplaintSafely(
    complaint(),
    "analysis-failed",
    new Date("2026-01-01T00:00:00Z"),
    [],
    () => {
      throw new Error("synthetic engine failure");
    },
    { error: (...args) => logs.push(args) }
  );
  assert.equal(result.analysisStatus, "Failed");
  assert.equal(result.suggestedCategoryId, null);
  assert.equal(result.suggestedSeverity, null);
  assert.equal(result.humanReviewStatus, "Pending Officer Review");
  assert.equal(logs.length, 1);
});
