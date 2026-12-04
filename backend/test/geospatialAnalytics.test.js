const test = require("node:test");
const assert = require("node:assert/strict");
const {
  clusterCoordinatePoints,
  distanceBetweenCoordinates,
  getJurisdictionCaution,
  getLocalityGroupKey,
  isValidCoordinate,
} = require("../../src/lib/geospatialAnalytics");

test("clusters only valid supplied coordinates and uses a reported point as anchor", () => {
  const points = [
    { id: "a", coordinates: { lat: 13, lng: 75 } },
    { id: "b", coordinates: { lat: 13.0008, lng: 75 } },
    { id: "c", coordinates: { lat: 13.0014, lng: 75 } },
    { id: "far", coordinates: { lat: 13.01, lng: 75 } },
    { id: "missing", coordinates: null },
    { id: "invalid", coordinates: { lat: 91, lng: 75 } },
  ];

  const clusters = clusterCoordinatePoints(points);

  assert.equal(clusters.length, 1);
  assert.deepEqual(
    clusters[0].points.map((point) => point.id),
    ["a", "b", "c"]
  );
  assert.ok(clusters[0].points.includes(clusters[0].anchor));
  assert.ok(
    clusters[0].points.every(
      (point) =>
        distanceBetweenCoordinates(
          clusters[0].anchor.coordinates,
          point.coordinates
        ) <= 250
    )
  );
  assert.equal(isValidCoordinate(points[4].coordinates), false);
  assert.equal(isValidCoordinate(points[5].coordinates), false);
});

test("keeps explicitly supplied locality identifiers and labels distinct", () => {
  assert.equal(
    getLocalityGroupKey({
      localityReferenceId: "loc-1",
      planningAreaSettlementId: "lpa-1",
      localityDisplayLabel: "Reported label",
    }),
    "historical-locality:loc-1"
  );
  assert.equal(
    getLocalityGroupKey({
      localityReferenceId: null,
      planningAreaSettlementId: "lpa-1",
      localityDisplayLabel: "Reported label",
    }),
    "planning-area-settlement:lpa-1"
  );
  assert.equal(
    getLocalityGroupKey({
      localityReferenceId: null,
      planningAreaSettlementId: null,
      localityDisplayLabel: "Reported label",
    }),
    "reported-locality:Reported label"
  );
  assert.equal(
    getLocalityGroupKey({
      localityReferenceId: null,
      planningAreaSettlementId: null,
      localityDisplayLabel: " ",
    }),
    "locality:not-supplied"
  );
});

test("warns from stored jurisdiction status without testing coordinates against boundaries", () => {
  assert.match(
    getJurisdictionCaution(
      "Local Planning Area (Outside Verified TMC Boundary)"
    ),
    /wider Local Planning Area.*Coordinates were not used/
  );
  assert.match(
    getJurisdictionCaution("Moodabidri TMC (Historical Ward Reference)"),
    /Historical municipal reference.*boundaries are not verified/
  );
  assert.match(
    getJurisdictionCaution("Jurisdiction verification required"),
    /requires verification.*no boundary or locality was inferred/
  );
});
