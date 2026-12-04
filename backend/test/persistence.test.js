const test = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const fs = require("node:fs/promises");
const path = require("node:path");
const mongoose = require("mongoose");
const { app } = require("../src/app");
const Complaint = require("../src/models/Complaint");
const ResolutionEvidence = require("../src/models/ResolutionEvidence");
const { env } = require("../src/config/env");

test("MongoDB persists the complaint lifecycle through the REST contract", {
  skip: !process.env.MONGODB_TEST_URI,
}, async (context) => {
  const baseUri = new URL(process.env.MONGODB_TEST_URI);
  const databaseName = `civicproof_backend_test_${randomUUID().replaceAll("-", "")}`;
  baseUri.pathname = `/${databaseName}`;
  await mongoose.connect(baseUri.toString(), { serverSelectionTimeoutMS: 5000 });
  let server = app.listen(0);
  const uploadedFileNames = [];
  context.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
    await Promise.all(uploadedFileNames.map(async (fileName) => {
      try {
        await fs.unlink(path.join(env.uploadDir, fileName));
      } catch (error) {
        if (error.code !== "ENOENT") throw error;
      }
    }));
  });
  await new Promise((resolve) => server.once("listening", resolve));
  const serverPort = server.address().port;
  let baseUrl = `http://127.0.0.1:${serverPort}/api`;
  async function request(path, method = "GET", data) {
    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers: data ? { "content-type": "application/json" } : undefined,
      body: data ? JSON.stringify(data) : undefined,
    });
    const body = await response.json();
    assert.ok(response.ok, `${method} ${path}: ${JSON.stringify(body)}`);
    return body.data;
  }
  async function uploadPhoto(name) {
    const form = new FormData();
    form.append(
      "file",
      new Blob([Buffer.from(`synthetic evidence: ${name}`)], { type: "image/jpeg" }),
      name
    );
    const response = await fetch(`${baseUrl}/uploads`, {
      method: "POST",
      body: form,
    });
    const body = await response.json();
    assert.ok(response.ok, `POST /uploads: ${JSON.stringify(body)}`);
    uploadedFileNames.push(body.data.fileName);
    return body.data.url;
  }

  const originalPhotoUrl = await uploadPhoto("original-road.jpg");
  const secondOriginalPhotoUrl = await uploadPhoto("original-context.jpg");

  const complaint = await request("/complaints", "POST", {
    title: "Pothole on the main road",
    description: "A pothole has been present since yesterday and affects pedestrians.",
    categoryId: "cat-roads-footpaths",
    severity: "Moderate",
    location: {
      wardNumber: 2,
      localityReferenceId: null,
      localityDisplayLabel: "Main Road",
      planningAreaSettlementId: null,
      landmarkOrAddress: "Near the bus stop",
      coordinates: { lat: 13.0667, lng: 74.995 },
      jurisdictionStatus: "Moodabidri TMC (Historical Ward Reference)",
      jurisdictionMessage: "Historical ward reference.",
    },
    photoUrls: [originalPhotoUrl, secondOriginalPhotoUrl],
    photoAlts: ["Road pothole", "Nearby road context"],
  });
  assert.ok(complaint.aiAnalysisId);
  assert.equal(complaint.isSyntheticDemo, true);
  assert.match(complaint.referenceNumber, /^CP-MDB-/);
  const indexes = await mongoose.connection.collection("complaints").indexes();
  assert.ok(indexes.some((index) => index.key.referenceNumber === 1 && index.unique));
  const analysis = await request(`/complaints/${complaint.id}/analysis`);
  assert.equal(analysis.complaintId, complaint.id);
  assert.equal(analysis.analysisType, "rule_based_demo");
  assert.equal(analysis.suggestedCategoryId, "cat-roads-footpaths");
  assert.ok(analysis.categoryConfidenceScore > 0);
  assert.ok(analysis.severityConfidenceScore > 0);
  assert.ok(Array.isArray(analysis.missingInformation));
  assert.ok(Array.isArray(analysis.relatedComplaints));
  assert.ok(
    (await request(`/complaints/${complaint.id}/timeline`)).some((event) =>
      event.summary.includes("Rule-based advisory analysis was generated")
    )
  );
  const repeatedAnalysis = await request(
    `/complaints/${complaint.id}/analyze`,
    "POST",
    {}
  );
  assert.equal(repeatedAnalysis.id, analysis.id);
  const reviewedAnalysis = await request(`/analyses/${analysis.id}/review`, "PATCH", {
    reviewStatus: "Modified by Officer",
    note: "Officer assessed the category and severity.",
    officerCategoryOverrideId: "cat-other-civic-issues",
    officerSeverityOverride: "High",
  });
  assert.equal(reviewedAnalysis.suggestedCategoryId, "cat-roads-footpaths");
  assert.equal(reviewedAnalysis.suggestedSeverity, "Medium");
  assert.equal(reviewedAnalysis.officerCategoryOverrideId, "cat-other-civic-issues");
  assert.equal(reviewedAnalysis.officerSeverityOverride, "High");
  const relatedComplaint = await request("/complaints", "POST", {
    title: "Pothole on the main road",
    description: "A pothole has been present since yesterday and affects pedestrians.",
    categoryId: "cat-roads-footpaths",
    severity: "Moderate",
    location: {
      wardNumber: 2,
      localityReferenceId: null,
      localityDisplayLabel: "Main Road",
      planningAreaSettlementId: null,
      landmarkOrAddress: "Near the bus stop",
      coordinates: { lat: 13.0667, lng: 74.995 },
      jurisdictionStatus: "Moodabidri TMC (Historical Ward Reference)",
      jurisdictionMessage: "Historical ward reference.",
    },
  });
  const relatedAnalysis = await request(
    `/complaints/${relatedComplaint.id}/analysis`
  );
  assert.ok(
    relatedAnalysis.relatedComplaints.some(
      (match) => match.referenceNumber === complaint.referenceNumber
    )
  );
  const underReview = await request(`/complaints/${complaint.id}/status`, "PATCH", {
    status: "Under Review",
  });
  assert.equal(underReview.status, "Under Review");
  const invalidTransition = await fetch(`${baseUrl}/complaints/${complaint.id}/status`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ status: "Resolved" }),
  });
  assert.equal(invalidTransition.status, 409);
  const updated = await request(`/complaints/${complaint.id}/status`, "PATCH", {
    status: "In Progress",
  });
  assert.equal(updated.status, "In Progress");
  const missingEvidence = await fetch(`${baseUrl}/complaints/${complaint.id}/resolution`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      resolutionPhotoUrl: "/uploads/00000000-0000-4000-8000-000000000000.jpg",
      resolutionPhotoAlt: "Missing image",
      resolutionLocationLabel: "Near the bus stop",
      resolutionCoordinates: { lat: 13.0667, lng: 74.995 },
      officerSummary: "Road surface repair was completed at the reported location.",
    }),
  });
  assert.equal(missingEvidence.status, 422);
  const resolutionPhotoUrl = await uploadPhoto("resolution-first.jpg");
  const resolution = await request(`/complaints/${complaint.id}/resolution`, "POST", {
    resolutionPhotoUrl,
    resolutionPhotoAlt: "Repaired road surface",
    resolutionLocationLabel: "Near the bus stop",
    resolutionCoordinates: { lat: 13.0667, lng: 74.995 },
    officerSummary: "Road surface repair was completed at the reported location.",
  });
  assert.equal(resolution.verificationStatus, "Awaiting Citizen Verification");
  assert.equal(resolution.isSyntheticDemo, true);
  assert.equal(resolution.originalPhotos.length, 2);
  assert.equal(resolution.originalPhotos[1].altText, "Nearby road context");
  assert.equal(resolution.currentVersion, 1);
  assert.equal(typeof resolution.originalPhotos[0].recordedAt, "string");
  assert.equal(typeof resolution.submittedAt, "string");
  assert.equal(resolution.auditHistory[0].action, "ResolutionSubmitted");
  assert.equal(resolution.auditHistory[0].actorId, null);
  assert.equal(resolution.auditHistory[0].actorIdentityStatus, "Unverified");
  const disputePhotoUrl = await uploadPhoto("citizen-dispute.jpg");
  const disputed = await request(
    `/complaints/${complaint.id}/dispute`,
    "POST",
    {
      reason: "The pothole is still visible after the reported repair.",
      supportingPhotoUrl: disputePhotoUrl,
    }
  );
  assert.equal(disputed.verificationStatus, "Reopened by Citizen");
  assert.equal(disputed.auditHistory[1].action, "CitizenDisputed");
  assert.equal(disputed.auditHistory[1].supportingPhotoUrl, disputePhotoUrl);
  assert.equal(disputed.auditHistory[1].actorIdentityStatus, "Unverified");
  const duplicateVerification = await fetch(`${baseUrl}/complaints/${complaint.id}/verify`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ action: "confirm" }),
  });
  assert.equal(duplicateVerification.status, 409);
  assert.equal((await request(`/complaints/${complaint.id}`)).status, "Reopened");
  const nextResolutionPhotoUrl = await uploadPhoto("resolution-second.jpg");
  const resubmitted = await request(`/complaints/${complaint.id}/resolution`, "POST", {
    resolutionPhotoUrl: nextResolutionPhotoUrl,
    resolutionPhotoAlt: "Second repair attempt",
    resolutionLocationLabel: "Near the bus stop",
    resolutionCoordinates: { lat: 13.0667, lng: 74.995 },
    officerSummary: "The remaining pothole was repaired and the road was reinspected.",
  });
  assert.equal(resubmitted.currentVersion, 2);
  assert.equal(resubmitted.previousVersions.length, 1);
  assert.equal(
    resubmitted.previousVersions[0].resolutionPhotoUrl,
    resolutionPhotoUrl
  );
  assert.equal(typeof resubmitted.previousVersions[0].submittedAt, "string");
  assert.equal(
    resubmitted.previousVersions[0].citizenFeedback,
    "The pothole is still visible after the reported repair."
  );
  assert.equal(resubmitted.auditHistory.length, 3);
  assert.equal(resubmitted.auditHistory[2].action, "ResolutionResubmitted");
  const concurrentConfirmations = await Promise.all([
    fetch(`${baseUrl}/complaints/${complaint.id}/verify`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "confirm" }),
    }),
    fetch(`${baseUrl}/complaints/${complaint.id}/verify`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "confirm" }),
    }),
  ]);
  assert.deepEqual(
    concurrentConfirmations.map((response) => response.status).sort(),
    [200, 409]
  );
  const confirmedResponse = await Promise.all(
    concurrentConfirmations.map((response) => response.json())
  );
  const confirmed = confirmedResponse.find((body) => body.data)?.data;
  assert.ok(confirmed);
  assert.equal(confirmed.verificationStatus, "Confirmed by Citizen");
  assert.equal(confirmed.auditHistory.length, 4);
  assert.equal(confirmed.auditHistory[3].actorIdentityStatus, "Unverified");
  const lifecycleTimeline = await request(`/complaints/${complaint.id}/timeline`);
  assert.ok(lifecycleTimeline.some((event) =>
    event.previousStatus === "Reopened" && event.status === "Resolved"
  ));
  assert.ok(lifecycleTimeline.some((event) =>
    event.previousStatus === "Resolved" && event.status === "Reopened"
  ));
  const storedResolution = await ResolutionEvidence.findOne({
    complaintId: complaint.id,
  }).lean();
  assert.equal(storedResolution.originalPhotos.length, 2);
  assert.equal(storedResolution.previousVersions.length, 1);
  assert.equal(storedResolution.auditHistory.length, 4);
  const validEvidenceId = resubmitted.id;
  await Complaint.updateOne(
    { _id: complaint.id },
    { $set: { resolutionEvidenceId: "missing-evidence-reference" } }
  );
  const brokenReference = await fetch(`${baseUrl}/complaints/${complaint.id}/resolution`);
  assert.equal(brokenReference.status, 409);
  await Complaint.updateOne(
    { _id: complaint.id },
    { $set: { resolutionEvidenceId: validEvidenceId } }
  );
  assert.equal((await request("/analytics")).totalComplaints, 2);
  const categories = await request("/analytics/categories");
  assert.equal(categories.categories[0].categoryId, "cat-roads-footpaths");
  assert.equal((await request("/analytics/wards")).wards[0].wardNumber, 2);

  await new Promise((resolve) => server.close(resolve));
  await mongoose.disconnect();
  await mongoose.connect(baseUri.toString(), { serverSelectionTimeoutMS: 5000 });
  server = app.listen(serverPort);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${serverPort}/api`;
  const restored = await request(`/complaints/${complaint.id}`);
  assert.equal(restored.referenceNumber, complaint.referenceNumber);
  assert.equal(restored.status, "Resolved");
  const restoredResolution = await request(
    `/complaints/${complaint.id}/resolution`
  );
  assert.equal(restoredResolution.currentVersion, 2);
  assert.equal(restoredResolution.auditHistory.length, 4);
  assert.equal(restoredResolution.originalPhotos.length, 2);
  assert.equal(restoredResolution.previousVersions[0].resolutionPhotoUrl, resolutionPhotoUrl);
});
