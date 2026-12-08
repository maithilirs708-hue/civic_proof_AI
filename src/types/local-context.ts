export type VerificationStatus =
  | "Officially verified"
  | "Historical government reference"
  | "Awaiting verification"
  | "Synthetic demonstration data";

export type JurisdictionStatus =
  | "Jurisdiction verified"
  | "Local Planning Area (Outside Verified Boundary)"
  | "Jurisdiction verification required"
  | "Jurisdiction verification pending";

export interface SourceReference {
  readonly id: string;
  readonly title: string;
  readonly publisher: string;
  readonly url: string;
  readonly sourceDate: string;
  readonly verificationStatus: VerificationStatus;
  readonly notes: string;
}

export interface MunicipalityIdentity {
  readonly name: string;
  readonly spellingVariants: readonly string[];
  readonly state: string;
  readonly district: string;
  readonly taluk: string;
  readonly urbanLocalBody: string;
  readonly shortName: string;
  readonly country: string;
  readonly centerCoordinates: {
    readonly lat: number;
    readonly lng: number;
    readonly note: string;
  };
  readonly verificationStatus: VerificationStatus;
  readonly sourceIds: readonly string[];
}

export interface WardRecord {
  readonly wardNumber: number;
  readonly identifier: string;
  readonly officialWardNameStatus: "Awaiting verification";
  readonly boundaryStatus: "Awaiting verification";
  readonly historicalLocalityIds: readonly string[];
  readonly verificationStatus: VerificationStatus;
  readonly sourceIds: readonly string[];
}

export interface LocalityReference {
  readonly id: string;
  readonly localityName: string;
  readonly wardNumber: number | null;
  readonly wardIdentifier: string | null;
  readonly sourceTitle: string;
  readonly sourceUrl: string;
  readonly sourceDate: string;
  readonly verificationStatus: VerificationStatus;
  readonly jurisdictionStatus: JurisdictionStatus;
  readonly note: string;
}

export interface PlanningAreaSettlement {
  readonly id: string;
  readonly name: string;
  readonly scopeDescription: string;
  readonly jurisdictionStatus: JurisdictionStatus;
  readonly verificationStatus: VerificationStatus;
  readonly warningMessage: string;
  readonly sourceIds: readonly string[];
}

export interface CivicServiceCategory {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly description: string;
  readonly functionalServiceGroup: string;
  readonly isOfficialDepartmentName: false;
  readonly demoSlaTargetHours: number;
  readonly slaPolicyStatus: "Configurable demonstration target";
}
