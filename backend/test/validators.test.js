const test = require("node:test");
const assert = require("node:assert/strict");
const {
  createComplaintSchema,
  verifyResolutionSchema,
} = require("../src/validators/complaintValidators");

const validComplaint = {
  title: "Pothole on Main Road",
  description: "A large pothole has been present since yesterday and affects pedestrians.",
  categoryId: "cat-roads-footpaths",
  location: {
    wardNumber: 2,
    localityReferenceId: null,
    localityDisplayLabel: "Main Road",
    planningAreaSettlementId: null,
    landmarkOrAddress: "Near the bus stop",
    coordinates: { lat: 13.0667, lng: 74.995 },
    jurisdictionStatus: "Jurisdiction verification required",
    jurisdictionMessage: "Historical boundary reference only.",
  },
};

test("complaint validator applies contract defaults and rejects coordinate overflow", () => {
  const parsed = createComplaintSchema.safeParse(validComplaint);
  assert.equal(parsed.success, true);
  if (parsed.success) {
    assert.equal(parsed.data.severity, "Moderate");
    assert.deepEqual(parsed.data.photoUrls, []);
  }
  const invalid = createComplaintSchema.safeParse({
    ...validComplaint,
    location: { ...validComplaint.location, coordinates: { lat: 99, lng: 0 } },
  });
  assert.equal(invalid.success, false);

  const withAddress = createComplaintSchema.safeParse({
    ...validComplaint,
    location: {
      ...validComplaint.location,
      address: "Main Road, Moodabidri, Dakshina Kannada, Karnataka, 574227",
    },
  });
  assert.equal(withAddress.success, true);

  const withNullAddress = createComplaintSchema.safeParse({
    ...validComplaint,
    location: { ...validComplaint.location, address: null },
  });
  assert.equal(withNullAddress.success, true);
});

test("citizen must provide feedback when requesting reopening", () => {
  assert.equal(verifyResolutionSchema.safeParse({ action: "reopen" }).success, false);
  assert.equal(verifyResolutionSchema.safeParse({ action: "confirm" }).success, true);
  assert.equal(
    verifyResolutionSchema.safeParse({
      action: "reopen",
      feedback: "The issue remains unresolved.",
      supportingPhotoUrl: "/uploads/123e4567-e89b-42d3-a456-426614174000.jpg",
    }).success,
    true
  );
  assert.equal(
    verifyResolutionSchema.safeParse({
      action: "reopen",
      feedback: "The issue remains unresolved.",
      supportingPhotoUrl: "",
    }).success,
    false
  );
});
