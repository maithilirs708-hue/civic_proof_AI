import {
  getMunicipalityById,
  municipalityToPlanningSettlement,
} from "@/data/india-locations";
import type { JurisdictionStatus } from "@/types";

export const JURISDICTION_VERIFICATION_WARNING = "Jurisdiction verification required.";

export interface JurisdictionEvaluation {
  readonly status: JurisdictionStatus;
  readonly message: string;
  readonly requiresVerification: boolean;
}

/**
 * Returns true only when the jurisdiction status indicates a verified
 * authority that a complaint can be assigned to.
 */
export function isJurisdictionVerified(status: JurisdictionStatus): boolean {
  return status === "Jurisdiction verified";
}

/**
 * Evaluates jurisdiction status from India-wide municipality data without
 * inventing ward boundaries or automatically assigning unverified areas
 * to any specific local body.
 */
export function evaluateJurisdiction(params: {
  wardNumber: number | null;
  localityReferenceId: string | null;
  planningAreaSettlementId: string | null;
  stateId: string | null;
  districtId: string | null;
  municipalityId: string | null;
  outsideVerifiedAreaFlag?: boolean;
}): JurisdictionEvaluation {
  if (params.outsideVerifiedAreaFlag) {
    return {
      status: "Jurisdiction verification pending",
      message: JURISDICTION_VERIFICATION_WARNING,
      requiresVerification: true,
    };
  }

  // Municipality-based evaluation using India-wide data
  if (params.municipalityId) {
    const municipality = getMunicipalityById(params.municipalityId);
    if (municipality) {
      if (municipality.wardDataAvailable) {
        return {
          status: "Jurisdiction verified",
          message:
            "Verified ward data is available for this municipality. Select a numbered ward to complete assignment.",
          requiresVerification: false,
        };
      }
      const planningSettlement = municipalityToPlanningSettlement(municipality);
      if (planningSettlement) {
        return {
          status: planningSettlement.jurisdictionStatus,
          message: planningSettlement.warningMessage,
          requiresVerification: true,
        };
      }
      return {
        status: "Jurisdiction verification pending",
        message: JURISDICTION_VERIFICATION_WARNING,
        requiresVerification: true,
      };
    }
  }

  if (params.planningAreaSettlementId) {
    // Generic planning area settlement check
    return {
      status: "Jurisdiction verification pending",
      message: JURISDICTION_VERIFICATION_WARNING,
      requiresVerification: true,
    };
  }

  // Without a verified ward or settlement, jurisdiction is pending
  return {
    status: "Jurisdiction verification pending",
    message: JURISDICTION_VERIFICATION_WARNING,
    requiresVerification: true,
  };
}
