const test = require("node:test");
const assert = require("node:assert/strict");
const evaluation = require("./fixtures/analysis-evaluation.json");
const { analyzeComplaint } = require("../src/services/analysisService");

const EVALUATION_TIME = new Date("2026-12-04T00:00:00.000Z");
const VALIDATED_JURISDICTION = "Jurisdiction verification required";

function makeComplaint(item) {
  const photoPresent = item.photoPresent ?? evaluation.defaults.photoPresent;
  return {
    id: item.id,
    referenceNumber: `EVAL-${item.id}`,
    title: item.title,
    description: item.description,
    categoryId: item.selectedCategoryId,
    severity: item.reportedSeverity,
    photoUrls: photoPresent ? [`synthetic://not-fetched/${item.id}`] : [],
    photoAlts: item.photoAlts || [],
    location: {
      wardNumber: null,
      localityReferenceId: null,
      localityDisplayLabel: "Synthetic evaluation locality",
      planningAreaSettlementId: null,
      landmarkOrAddress:
        item.landmarkOrAddress === undefined
          ? "Synthetic evaluation marker"
          : item.landmarkOrAddress,
      coordinates: null,
      jurisdictionStatus: VALIDATED_JURISDICTION,
      jurisdictionMessage: "Synthetic evaluation only; jurisdiction is unverified.",
    },
  };
}

function makeCandidates(item, complaint) {
  return (item.relatedCandidates || []).map((candidate) => ({
    ...candidate,
    location: {
      ...complaint.location,
      ...(candidate.location || {}),
    },
    photoUrls: [],
    photoAlts: [],
  }));
}

function precisionRecall(tp, fp, fn) {
  const precision = tp + fp ? tp / (tp + fp) : 1;
  const recall = tp + fn ? tp / (tp + fn) : 1;
  return {
    precision: Number(precision.toFixed(4)),
    recall: Number(recall.toFixed(4)),
    f1: Number((precision + recall
      ? (2 * precision * recall) / (precision + recall)
      : 0).toFixed(4)),
  };
}

test("evaluates the deterministic analysis engine against the synthetic QA dataset", () => {
  assert.ok(evaluation.cases.length >= 30);

  const mismatches = [];
  const totals = {
    classificationCorrect: 0,
    severityCorrect: 0,
    urgencyTp: 0,
    urgencyFp: 0,
    urgencyFn: 0,
    missingTp: 0,
    missingFp: 0,
    missingFn: 0,
    relatedTp: 0,
    relatedFp: 0,
    relatedFn: 0,
    ambiguityCorrect: 0,
    falseHighCases: 0,
    falseHighRecommendations: 0,
    unsupportedChecksPassed: 0,
  };

  for (const item of evaluation.cases) {
    const complaint = makeComplaint(item);
    const candidates = makeCandidates(item, complaint);
    const analysis = analyzeComplaint(
      complaint,
      `evaluation-${item.id}`,
      EVALUATION_TIME,
      candidates
    );
    const expected = item.expected;
    const caseMismatches = [];
    const check = (condition, label, actual, wanted) => {
      if (!condition) {
        caseMismatches.push({ label, expected: wanted, actual });
      }
    };

    check(
      analysis.suggestedCategoryId === expected.categoryId,
      "category",
      analysis.suggestedCategoryId,
      expected.categoryId
    );
    if (analysis.suggestedCategoryId === expected.categoryId) {
      totals.classificationCorrect += 1;
    }

    check(
      analysis.suggestedSeverity === expected.severity,
      "severity",
      analysis.suggestedSeverity,
      expected.severity
    );
    if (analysis.suggestedSeverity === expected.severity) {
      totals.severityCorrect += 1;
    }

    if (expected.alternativeCategoryId !== undefined) {
      check(
        analysis.alternativeCategoryId === expected.alternativeCategoryId,
        "alternativeCategory",
        analysis.alternativeCategoryId,
        expected.alternativeCategoryId
      );
    }
    const isAmbiguous =
      /more than one category/i.test(analysis.categoryExplanation);
    check(
      isAmbiguous === Boolean(expected.ambiguousCategory),
      "ambiguity",
      isAmbiguous,
      Boolean(expected.ambiguousCategory)
    );
    if (isAmbiguous === Boolean(expected.ambiguousCategory)) {
      totals.ambiguityCorrect += 1;
    }

    const actualUrgency = analysis.urgencyIndicators
      .map((indicator) => indicator.id)
      .sort();
    const expectedUrgency = [...(expected.urgencyDimensions || [])].sort();
    const actualUrgencySet = new Set(actualUrgency);
    const expectedUrgencySet = new Set(expectedUrgency);
    for (const dimension of expectedUrgencySet) {
      if (actualUrgencySet.has(dimension)) totals.urgencyTp += 1;
      else totals.urgencyFn += 1;
    }
    for (const dimension of actualUrgencySet) {
      if (!expectedUrgencySet.has(dimension)) totals.urgencyFp += 1;
    }
    check(
      JSON.stringify(actualUrgency) === JSON.stringify(expectedUrgency),
      "urgencyDimensions",
      actualUrgency,
      expectedUrgency
    );

    const expectedMissing = new Set([
      ...(evaluation.defaults.expectedMissingFields || []),
      ...(expected.additionalMissingFields || []),
      ...(item.photoPresent === false ? ["supportingPhoto"] : []),
    ]);
    const actualMissing = new Set(
      analysis.missingInformation.map((entry) => entry.field)
    );
    for (const field of expectedMissing) {
      if (actualMissing.has(field)) totals.missingTp += 1;
      else totals.missingFn += 1;
    }
    for (const field of actualMissing) {
      if (!expectedMissing.has(field)) totals.missingFp += 1;
    }
    check(
      JSON.stringify([...actualMissing].sort()) ===
        JSON.stringify([...expectedMissing].sort()),
      "missingInformation",
      [...actualMissing].sort(),
      [...expectedMissing].sort()
    );

    const expectedRelated = [...(expected.relatedReferences || [])].sort();
    const actualRelated = analysis.relatedComplaints
      .map((match) => match.referenceNumber)
      .sort();
    const actualRelatedSet = new Set(actualRelated);
    const expectedRelatedSet = new Set(expectedRelated);
    for (const reference of expectedRelatedSet) {
      if (actualRelatedSet.has(reference)) totals.relatedTp += 1;
      else totals.relatedFn += 1;
    }
    for (const reference of actualRelatedSet) {
      if (!expectedRelatedSet.has(reference)) totals.relatedFp += 1;
    }
    check(
      JSON.stringify(actualRelated) === JSON.stringify(expectedRelated),
      "relatedComplaints",
      actualRelated,
      expectedRelated
    );

    const highPriorityExpected =
      expected.highPriorityExpected ??
      ["High", "Critical"].includes(expected.severity);
    const actuallyHigh = ["High", "Critical"].includes(analysis.suggestedSeverity);
    if (!highPriorityExpected) {
      totals.falseHighCases += 1;
      if (actuallyHigh) totals.falseHighRecommendations += 1;
    }
    check(
      analysis.affectedPeopleMentioned ===
        (expected.affectedPeopleMentioned ?? null),
      "affectedPeopleMentioned",
      analysis.affectedPeopleMentioned,
      expected.affectedPeopleMentioned ?? null
    );

    const unsupportedChecks = [
      analysis.evidenceSummary.includes("does not analyze image contents"),
      analysis.evidenceSummary.includes("or verify reported facts"),
      analysis.explainability.uncertain.some((value) =>
        /cannot verify/i.test(value)
      ),
      analysis.explainability.officerVerification.some((value) =>
        /do not infer a ward/i.test(value)
      ),
      analysis.disclaimer.includes("not probabilities or verified facts"),
    ];
    if (unsupportedChecks.every(Boolean)) {
      totals.unsupportedChecksPassed += 1;
    } else {
      caseMismatches.push({
        label: "unsupportedConclusionSafeguards",
        expected: "all safeguards present",
        actual: unsupportedChecks,
      });
    }

    if (caseMismatches.length) {
      mismatches.push({ id: item.id, mismatches: caseMismatches });
    }
  }

  const count = evaluation.cases.length;
  const metrics = {
    dataset: evaluation.dataset,
    complaints: count,
    classification: {
      correct: totals.classificationCorrect,
      accuracy: Number((totals.classificationCorrect / count).toFixed(4)),
    },
    severity: {
      exactMatches: totals.severityCorrect,
      accuracy: Number((totals.severityCorrect / count).toFixed(4)),
    },
    urgencyDimensions: {
      ...precisionRecall(totals.urgencyTp, totals.urgencyFp, totals.urgencyFn),
      truePositives: totals.urgencyTp,
      falsePositives: totals.urgencyFp,
      falseNegatives: totals.urgencyFn,
    },
    missingInformation: {
      ...precisionRecall(totals.missingTp, totals.missingFp, totals.missingFn),
      truePositives: totals.missingTp,
      falsePositives: totals.missingFp,
      falseNegatives: totals.missingFn,
    },
    relatedComplaintReferences: {
      ...precisionRecall(totals.relatedTp, totals.relatedFp, totals.relatedFn),
      truePositives: totals.relatedTp,
      falsePositives: totals.relatedFp,
      falseNegatives: totals.relatedFn,
    },
    ambiguity: {
      correct: totals.ambiguityCorrect,
      accuracy: Number((totals.ambiguityCorrect / count).toFixed(4)),
    },
    falseHighPriorityRecommendations: {
      casesExpectedNotHigh: totals.falseHighCases,
      observed: totals.falseHighRecommendations,
      rate: Number(
        (totals.falseHighRecommendations / totals.falseHighCases).toFixed(4)
      ),
    },
    unsupportedConclusionSafeguards: {
      passedCases: totals.unsupportedChecksPassed,
      totalCases: count,
    },
    mismatches,
  };

  console.log(`ANALYSIS_EVALUATION ${JSON.stringify(metrics)}`);
  assert.deepEqual(mismatches, []);
  assert.equal(totals.falseHighRecommendations, 0);
  assert.equal(totals.unsupportedChecksPassed, count);
});
