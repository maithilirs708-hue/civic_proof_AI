import type { MunicipalityIdentity, PlanningAreaSettlement } from "@/types";

export const JURISDICTION_VERIFICATION_WARNING = "Jurisdiction verification required.";

export const MOODABIDRI_MUNICIPALITY: MunicipalityIdentity = {
  name: "Moodabidri",
  spellingVariants: ["Moodabidri", "Moodbidri", "Mudbidri"],
  state: "Karnataka",
  district: "Dakshina Kannada",
  taluk: "Moodabidri",
  urbanLocalBody: "Moodabidri Town Municipal Council",
  shortName: "Moodabidri TMC",
  country: "India",
  centerCoordinates: {
    lat: 13.0686,
    lng: 74.9936,
    note: "Town center reference point for map framing only; does not represent verified municipal or ward boundaries.",
  },
  verificationStatus: "Officially verified",
  sourceIds: ["dk-municipal-admin", "dk-collectorate", "moodabidri-tmc-portal"],
};

export const MOODABIDRI_PLANNING_AREA_SETTLEMENTS: readonly PlanningAreaSettlement[] = [
  {
    id: "lpa-moodabidri-municipal",
    name: "Moodabidri Municipal Area",
    scopeDescription: "Core urban area within Moodabidri Town Municipal Council.",
    jurisdictionStatus: "Moodabidri TMC (Historical Ward Reference)",
    verificationStatus: "Historical government reference",
    warningMessage:
      "Ward boundaries remain unverified; select a numbered ward or historical locality reference if known.",
    sourceIds: ["census-india-mudbidri", "kla-works-2022"],
  },
  {
    id: "lpa-puttige",
    name: "Parts of Puttige village",
    scopeDescription: "Included in the wider Moodabidri Local Planning Area outside core TMC limits.",
    jurisdictionStatus: "Local Planning Area (Outside Verified TMC Boundary)",
    verificationStatus: "Historical government reference",
    warningMessage: JURISDICTION_VERIFICATION_WARNING,
    sourceIds: ["dk-district-maps"],
  },
  {
    id: "lpa-padumarnadu",
    name: "Parts of Padumarnadu village",
    scopeDescription: "Included in the wider Moodabidri Local Planning Area outside core TMC limits.",
    jurisdictionStatus: "Local Planning Area (Outside Verified TMC Boundary)",
    verificationStatus: "Historical government reference",
    warningMessage: JURISDICTION_VERIFICATION_WARNING,
    sourceIds: ["dk-district-maps"],
  },
  {
    id: "lpa-belvayi",
    name: "Parts of Belvayi village",
    scopeDescription: "Included in the wider Moodabidri Local Planning Area outside core TMC limits.",
    jurisdictionStatus: "Local Planning Area (Outside Verified TMC Boundary)",
    verificationStatus: "Historical government reference",
    warningMessage: JURISDICTION_VERIFICATION_WARNING,
    sourceIds: ["dk-district-maps"],
  },
  {
    id: "lpa-hosabettu",
    name: "Parts of Hosabettu village",
    scopeDescription: "Included in the wider Moodabidri Local Planning Area outside core TMC limits.",
    jurisdictionStatus: "Local Planning Area (Outside Verified TMC Boundary)",
    verificationStatus: "Historical government reference",
    warningMessage: JURISDICTION_VERIFICATION_WARNING,
    sourceIds: ["dk-district-maps"],
  },
];
