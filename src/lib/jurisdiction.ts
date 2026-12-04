import {
  JURISDICTION_VERIFICATION_WARNING,
  getLocalityById,
  getPlanningSettlementById,
  getWardByNumber,
} from "@/data/moodabidri";
import type { JurisdictionStatus } from "@/types";

export interface JurisdictionEvaluation {
  readonly status: JurisdictionStatus;
  readonly message: string;
  readonly requiresVerification: boolean;
}

/**
 * Evaluates jurisdiction status from configured Moodabidri datasets without
 * inventing ward boundaries or automatically assigning unverified areas to Moodabidri TMC.
 */
export function evaluateJurisdiction(params: {
  wardNumber: number | null;
  localityReferenceId: string | null;
  planningAreaSettlementId: string | null;
  outsideVerifiedAreaFlag?: boolean;
}): JurisdictionEvaluation {
  if (params.outsideVerifiedAreaFlag) {
    return {
      status: "Jurisdiction verification required",
      message: JURISDICTION_VERIFICATION_WARNING,
      requiresVerification: true,
    };
  }

  if (params.planningAreaSettlementId) {
    const settlement = getPlanningSettlementById(params.planningAreaSettlementId);
    if (
      settlement &&
      settlement.jurisdictionStatus ===
        "Local Planning Area (Outside Verified TMC Boundary)"
    ) {
      return {
        status: settlement.jurisdictionStatus,
        message: JURISDICTION_VERIFICATION_WARNING,
        requiresVerification: true,
      };
    }
  }

  if (params.localityReferenceId) {
    const locality = getLocalityById(params.localityReferenceId);
    if (locality) {
      return {
        status: locality.jurisdictionStatus,
        message:
          "Associated with a historical municipal works reference. Current ward delimitation awaits official verification.",
        requiresVerification: false,
      };
    }
  }

  if (params.wardNumber !== null) {
    const ward = getWardByNumber(params.wardNumber);
    if (ward) {
      return {
        status: "Moodabidri TMC (Historical Ward Reference)",
        message:
          "Matched to a numbered historical ward identifier. Exact ward boundaries await official verification.",
        requiresVerification: false,
      };
    }
  }

  return {
    status: "Jurisdiction verification required",
    message: JURISDICTION_VERIFICATION_WARNING,
    requiresVerification: true,
  };
}
