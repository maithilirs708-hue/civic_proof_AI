export {
  MOODABIDRI_SOURCES,
  SOURCE_MAP,
} from "./sources";

export {
  JURISDICTION_VERIFICATION_WARNING,
  MOODABIDRI_MUNICIPALITY,
  MOODABIDRI_PLANNING_AREA_SETTLEMENTS,
} from "./municipality";

export {
  MOODABIDRI_LOCALITIES,
  MOODABIDRI_WARDS,
} from "./wards";

export {
  CIVIC_SERVICE_CATEGORIES,
  FUNCTIONAL_SERVICE_GROUPS,
} from "./categories";

import { CIVIC_SERVICE_CATEGORIES } from "./categories";
import { MOODABIDRI_LOCALITIES, MOODABIDRI_WARDS } from "./wards";
import { MOODABIDRI_PLANNING_AREA_SETTLEMENTS } from "./municipality";
import type {
  CivicServiceCategory,
  LocalityReference,
  PlanningAreaSettlement,
  WardRecord,
} from "@/types";

export function getWardByNumber(wardNumber: number): WardRecord | undefined {
  return MOODABIDRI_WARDS.find((ward) => ward.wardNumber === wardNumber);
}

export function getLocalityById(id: string): LocalityReference | undefined {
  return MOODABIDRI_LOCALITIES.find((locality) => locality.id === id);
}

export function getLocalitiesForWard(
  wardNumber: number
): readonly LocalityReference[] {
  return MOODABIDRI_LOCALITIES.filter(
    (locality) => locality.wardNumber === wardNumber
  );
}

export function getCategoryById(id: string): CivicServiceCategory | undefined {
  return CIVIC_SERVICE_CATEGORIES.find((category) => category.id === id);
}

export function getPlanningSettlementById(
  id: string
): PlanningAreaSettlement | undefined {
  return MOODABIDRI_PLANNING_AREA_SETTLEMENTS.find(
    (settlement) => settlement.id === id
  );
}

/**
 * Normalizes Moodabidri / Moodbidri / Mudbidri spelling variants for search matching
 * while preserving "Moodabidri" in the main user interface.
 */
export function normalizeMoodabidriQuery(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/\b(moodbidri|mudbidri)\b/g, "moodabidri");
}
