const test = require("node:test");
const assert = require("node:assert/strict");
const Complaint = require("../src/models/Complaint");
const AIAnalysis = require("../src/models/AIAnalysis");
const complaints = require("../src/services/complaintService");
const { CATEGORIES } = require("../src/services/analysisService");
const { toComplaintResponse } = require("../src/services/mappingService");

test("complaint creation rejects missing or non-citizen identities", async () => {
  const input = {
    categoryId: Object.keys(CATEGORIES)[0],
    photoUrls: [],
    photoAlts: [],
  };
  await assert.rejects(
    complaints.createComplaint(input),
    (error) => error.status === 401 && error.code === "AUTHENTICATION_REQUIRED"
  );
  await assert.rejects(
    complaints.createComplaint(input, { id: "officer-id", role: "Officer" }),
    (error) => error.status === 403 && error.code === "FORBIDDEN"
  );
});

test("complaint creation assigns ownership from the authenticated citizen context", async () => {
  const previousCreate = Complaint.create;
  const expectedError = new Error("Stop after inspecting the persisted fields.");
  let persistedInput;
  Complaint.create = async (input) => {
    persistedInput = input;
    throw expectedError;
  };
  try {
    await assert.rejects(
      complaints.createComplaint(
        {
          categoryId: Object.keys(CATEGORIES)[0],
          photoUrls: [],
          photoAlts: [],
          reporterUserId: "attacker-controlled-id",
        },
        { id: "authenticated-citizen-id", role: "Citizen" }
      ),
      expectedError
    );
    assert.equal(persistedInput.reporterUserId, "authenticated-citizen-id");
  } finally {
    Complaint.create = previousCreate;
  }
});

test("citizen complaint lists are filtered to their authenticated owner", async () => {
  const previousFind = Complaint.find;
  let queryFilter;
  Complaint.find = (filter) => {
    queryFilter = filter;
    const query = {
      populate() { return this; },
      sort() { return this; },
      skip() { return this; },
      limit() { return this; },
      lean: async () => [],
    };
    return query;
  };
  try {
    const result = await complaints.listComplaints({}, {
      id: "authenticated-citizen-id",
      role: "Citizen",
    });
    assert.deepEqual(result, []);
    assert.equal(queryFilter.reporterUserId, "authenticated-citizen-id");
  } finally {
    Complaint.find = previousFind;
  }
});

test("complaint response displays the populated reporter account identity", () => {
  const response = toComplaintResponse({
    _id: "complaint-id",
    referenceNumber: "CP-MDB-TEST",
    submittedAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
    timeline: [],
    reporterUserId: {
      _id: "citizen-account-id",
      email: "citizen@example.test",
    },
    reporterLabel: "Authenticated citizen",
  });
  assert.equal(response.reporterLabel, "citizen@example.test");
});

test("citizen analysis responses do not reveal related complaints owned by others", async () => {
  const previousFindById = Complaint.findById;
  const previousFindOne = AIAnalysis.findOne;
  Complaint.findById = async () => ({ _id: "complaint-id" });
  AIAnalysis.findOne = () => ({
    lean: async () => ({
      id: "analysis-id",
      complaintId: "complaint-id",
      generatedAt: new Date("2026-01-01T00:00:00.000Z"),
      relatedComplaints: [{
        referenceNumber: "CP-MDB-PRIVATE",
        similarityScore: 0.9,
        reason: "Synthetic related complaint.",
      }],
    }),
  });
  try {
    const citizenResult = await complaints.getAnalysis("complaint-id", {
      id: "citizen-id",
      role: "Citizen",
    });
    const officerResult = await complaints.getAnalysis("complaint-id", {
      id: "officer-id",
      role: "Officer",
    });
    assert.deepEqual(citizenResult.relatedComplaints, []);
    assert.equal(officerResult.relatedComplaints[0].referenceNumber, "CP-MDB-PRIVATE");
  } finally {
    Complaint.findById = previousFindById;
    AIAnalysis.findOne = previousFindOne;
  }
});
