const test = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const mongoose = require("mongoose");
const { app } = require("../src/app");

test("MongoDB persists the complaint lifecycle through the REST contract", {
  skip: !process.env.MONGODB_TEST_URI,
}, async (context) => {
  const baseUri = new URL(process.env.MONGODB_TEST_URI);
  const databaseName = `civicproof_backend_test_${randomUUID().replaceAll("-", "")}`;
  baseUri.pathname = `/${databaseName}`;
  await mongoose.connect(baseUri.toString(), { serverSelectionTimeoutMS: 5000 });
  let server = app.listen(0);
  context.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  await new Promise((resolve) => server.once("listening", resolve));
  let baseUrl = `http://127.0.0.1:${server.address().port}/api`;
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
  });
  assert.ok(complaint.aiAnalysisId);
  assert.equal(complaint.isSyntheticDemo, true);
  assert.match(complaint.referenceNumber, /^CP-MDB-/);
  const indexes = await mongoose.connection.collection("complaints").indexes();
  assert.ok(indexes.some((index) => index.key.referenceNumber === 1 && index.unique));
  const analysis = await request(`/complaints/${complaint.id}/analysis`);
  assert.equal(analysis.complaintId, complaint.id);
  assert.equal(analysis.analysisType, "rule_based_demo");
  assert.ok(
    (await request(`/complaints/${complaint.id}/timeline`)).some((event) =>
      event.summary.includes("Rule-based advisory analysis was generated")
    )
  );
  await request(`/analyses/${analysis.id}/review`, "PATCH", {
    reviewStatus: "Accepted by Officer",
    note: "Category suggestion reviewed.",
  });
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
  const resolution = await request(`/complaints/${complaint.id}/resolution`, "POST", {
    resolutionPhotoUrl: "/uploads/resolution.jpg",
    resolutionPhotoAlt: "Repaired road surface",
    resolutionLocationLabel: "Near the bus stop",
    resolutionCoordinates: { lat: 13.0667, lng: 74.995 },
    officerSummary: "Road surface repair was completed at the reported location.",
  });
  assert.equal(resolution.verificationStatus, "Awaiting Citizen Verification");
  assert.equal(resolution.isSyntheticDemo, true);
  const verified = await request(
    `/complaints/${complaint.id}/verify`,
    "POST",
    { action: "reopen", feedback: "The pothole is still visible." }
  );
  assert.equal(verified.verificationStatus, "Reopened by Citizen");
  const duplicateVerification = await fetch(`${baseUrl}/complaints/${complaint.id}/verify`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ action: "confirm" }),
  });
  assert.equal(duplicateVerification.status, 409);
  assert.equal((await request(`/complaints/${complaint.id}`)).status, "Reopened");
  assert.equal((await request("/analytics")).totalComplaints, 1);
  const categories = await request("/analytics/categories");
  assert.equal(categories.categories[0].categoryId, "cat-roads-footpaths");
  assert.equal((await request("/analytics/wards")).wards[0].wardNumber, 2);

  await new Promise((resolve) => server.close(resolve));
  await mongoose.disconnect();
  await mongoose.connect(baseUri.toString(), { serverSelectionTimeoutMS: 5000 });
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}/api`;
  const restored = await request(`/complaints/${complaint.id}`);
  assert.equal(restored.referenceNumber, complaint.referenceNumber);
  assert.equal(restored.status, "Reopened");
});
