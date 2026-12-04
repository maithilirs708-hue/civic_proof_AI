export interface GeographicCoordinate {
  readonly lat: number;
  readonly lng: number;
}

export interface GeographicPoint {
  readonly id: string;
  readonly coordinates: GeographicCoordinate | null;
}

export interface SpatialCluster<T extends GeographicPoint> {
  readonly anchor: T;
  readonly points: readonly T[];
}

export interface LocalityFields {
  readonly localityReferenceId: string | null;
  readonly planningAreaSettlementId: string | null;
  readonly localityDisplayLabel: string;
}

export declare const SPATIAL_CLUSTER_RADIUS_METERS: 250;
export declare const MIN_SPATIAL_CLUSTER_REPORTS: 2;

export declare function isValidCoordinate(
  coordinate: GeographicCoordinate | null | undefined
): coordinate is GeographicCoordinate;

export declare function distanceBetweenCoordinates(
  left: GeographicCoordinate,
  right: GeographicCoordinate
): number;

export declare function clusterCoordinatePoints<T extends GeographicPoint>(
  input: readonly T[],
  radiusMeters?: number
): readonly SpatialCluster<T>[];

export declare function getLocalityGroupKey(location: LocalityFields): string;

export declare function getJurisdictionCaution(status: string): string;
