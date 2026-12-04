const SPATIAL_CLUSTER_RADIUS_METERS = 250;
const MIN_SPATIAL_CLUSTER_REPORTS = 2;
const EARTH_RADIUS_METERS = 6_371_008.8;

function isValidCoordinate(coordinate) {
  return Boolean(
    coordinate &&
      Number.isFinite(coordinate.lat) &&
      Number.isFinite(coordinate.lng) &&
      Math.abs(coordinate.lat) <= 90 &&
      Math.abs(coordinate.lng) <= 180
  );
}

function distanceBetweenCoordinates(left, right) {
  const toRadians = (degrees) => (degrees * Math.PI) / 180;
  const latitudeDelta = toRadians(right.lat - left.lat);
  const longitudeDelta = toRadians(right.lng - left.lng);
  const leftLatitude = toRadians(left.lat);
  const rightLatitude = toRadians(right.lat);
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(leftLatitude) *
      Math.cos(rightLatitude) *
      Math.sin(longitudeDelta / 2) ** 2;
  const boundedHaversine = Math.min(1, Math.max(0, haversine));
  return (
    2 *
    EARTH_RADIUS_METERS *
    Math.atan2(
      Math.sqrt(boundedHaversine),
      Math.sqrt(1 - boundedHaversine)
    )
  );
}

function clusterCoordinatePoints(input, radiusMeters = SPATIAL_CLUSTER_RADIUS_METERS) {
  if (!Number.isFinite(radiusMeters) || radiusMeters <= 0) {
    throw new RangeError("Cluster radius must be a positive finite distance.");
  }

  const points = input
    .filter((point) => isValidCoordinate(point.coordinates))
    .slice()
    .sort((left, right) => left.id.localeCompare(right.id));
  const neighbors = points.map((point) =>
    points
      .map((candidate, index) => ({
        candidate,
        index,
        distance: distanceBetweenCoordinates(
          point.coordinates,
          candidate.coordinates
        ),
      }))
      .filter((item) => item.distance <= radiusMeters)
  );
  const remaining = new Set(points.map((_, index) => index));
  const clusters = [];

  while (remaining.size >= MIN_SPATIAL_CLUSTER_REPORTS) {
    let bestAnchorIndex = null;
    let bestNeighbors = [];

    for (const index of remaining) {
      const nearby = neighbors[index]
        .filter((item) => remaining.has(item.index))
        .map((item) => item.index);
      if (
        nearby.length > bestNeighbors.length ||
        (nearby.length === bestNeighbors.length &&
          bestAnchorIndex !== null &&
          points[index].id.localeCompare(points[bestAnchorIndex].id) < 0)
      ) {
        bestAnchorIndex = index;
        bestNeighbors = nearby;
      }
    }

    if (
      bestAnchorIndex === null ||
      bestNeighbors.length < MIN_SPATIAL_CLUSTER_REPORTS
    ) {
      break;
    }

    clusters.push({
      anchor: points[bestAnchorIndex],
      points: bestNeighbors.map((index) => points[index]),
    });
    bestNeighbors.forEach((index) => remaining.delete(index));
  }

  return clusters.sort(
    (left, right) =>
      right.points.length - left.points.length ||
      left.anchor.id.localeCompare(right.anchor.id)
  );
}

function getLocalityGroupKey(location) {
  if (location.localityReferenceId) {
    return `historical-locality:${location.localityReferenceId}`;
  }
  if (location.planningAreaSettlementId) {
    return `planning-area-settlement:${location.planningAreaSettlementId}`;
  }
  const displayLabel = location.localityDisplayLabel.trim();
  return displayLabel
    ? `reported-locality:${displayLabel}`
    : "locality:not-supplied";
}

function getJurisdictionCaution(status) {
  if (status === "Local Planning Area (Outside Verified TMC Boundary)") {
    return "The supplied record labels this as a wider Local Planning Area settlement outside the verified TMC boundary. Coordinates were not used to determine jurisdiction.";
  }
  if (status === "Moodabidri TMC (Historical Ward Reference)") {
    return "Historical municipal reference only; current TMC and ward boundaries are not verified.";
  }
  return "Municipal jurisdiction requires verification; no boundary or locality was inferred from coordinates.";
}

module.exports = {
  MIN_SPATIAL_CLUSTER_REPORTS,
  SPATIAL_CLUSTER_RADIUS_METERS,
  clusterCoordinatePoints,
  distanceBetweenCoordinates,
  getJurisdictionCaution,
  getLocalityGroupKey,
  isValidCoordinate,
};
