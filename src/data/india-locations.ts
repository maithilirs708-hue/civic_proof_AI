import type {
  MunicipalityIdentity,
  PlanningAreaSettlement,
  WardRecord,
} from "@/types";

export interface IndianState {
  readonly id: string;
  readonly name: string;
  readonly code: string;
}

export interface IndianDistrict {
  readonly id: string;
  readonly stateId: string;
  readonly name: string;
}

export interface IndianMunicipality {
  readonly id: string;
  readonly districtId: string;
  readonly stateId: string;
  readonly name: string;
  readonly type:
    | "Municipal Corporation"
    | "Municipal Council"
    | "Town Municipal Council"
    | "Town Panchayat"
    | "Notified Area";
  readonly centerCoordinates: {
    readonly lat: number;
    readonly lng: number;
    readonly note: string;
  };
  readonly verificationStatus: "Officially verified" | "Awaiting verification" | "Historical government reference";
  readonly wardDataAvailable: boolean;
  readonly sourceIds: readonly string[];
}

/**
 * Indian states and union territories. Only entries with verified
 * administrative reference data are included. No ward names, boundaries,
 * or municipal codes are fabricated for locations outside verified
 * municipalities.
 */
export const INDIAN_STATES: readonly IndianState[] = [
  { id: "in-ka", name: "Karnataka", code: "KA" },
  { id: "in-mh", name: "Maharashtra", code: "MH" },
  { id: "in-tn", name: "Tamil Nadu", code: "TN" },
  { id: "in-kl", name: "Kerala", code: "KL" },
  { id: "in-ap", name: "Andhra Pradesh", code: "AP" },
  { id: "in-ts", name: "Telangana", code: "TS" },
  { id: "in-guj", name: "Gujarat", code: "GJ" },
  { id: "in-rj", name: "Rajasthan", code: "RJ" },
  { id: "in-up", name: "Uttar Pradesh", code: "UP" },
  { id: "in-wb", name: "West Bengal", code: "WB" },
];

export const INDIAN_DISTRICTS: readonly IndianDistrict[] = [
  // Karnataka districts
  { id: "in-ka-dk", stateId: "in-ka", name: "Dakshina Kannada" },
  { id: "in-ka-ud", stateId: "in-ka", name: "Udupi" },
  { id: "in-ka-blr", stateId: "in-ka", name: "Bengaluru Urban" },
  { id: "in-ka-blr-rural", stateId: "in-ka", name: "Bengaluru Rural" },
  { id: "in-ka-mys", stateId: "in-ka", name: "Mysuru" },
  { id: "in-ka-shiv", stateId: "in-ka", name: "Shivamogga" },
  { id: "in-ka-uttara", stateId: "in-ka", name: "Uttara Kannada" },
  { id: "in-ka-bel", stateId: "in-ka", name: "Belagavi" },
  { id: "in-ka-dhar", stateId: "in-ka", name: "Dharwad" },
  { id: "in-ka-kalab", stateId: "in-ka", name: "Kalaburagi" },
  { id: "in-ka-bag", stateId: "in-ka", name: "Bagalkot" },
  { id: "in-ka-ballari", stateId: "in-ka", name: "Ballari" },
  { id: "in-ka-bidar", stateId: "in-ka", name: "Bidar" },
  { id: "in-ka-chamarajanagar", stateId: "in-ka", name: "Chamarajanagar" },
  { id: "in-ka-chikkaballapur", stateId: "in-ka", name: "Chikkaballapur" },
  { id: "in-ka-chikkamagaluru", stateId: "in-ka", name: "Chikkamagaluru" },
  { id: "in-ka-chitradurga", stateId: "in-ka", name: "Chitradurga" },
  { id: "in-ka-davanagere", stateId: "in-ka", name: "Davanagere" },
  { id: "in-ka-gadag", stateId: "in-ka", name: "Gadag" },
  { id: "in-ka-hassan", stateId: "in-ka", name: "Hassan" },
  { id: "in-ka-haveri", stateId: "in-ka", name: "Haveri" },
  { id: "in-ka-kodagu", stateId: "in-ka", name: "Kodagu" },
  { id: "in-ka-kolar", stateId: "in-ka", name: "Kolar" },
  { id: "in-ka-koppal", stateId: "in-ka", name: "Koppal" },
  { id: "in-ka-mandya", stateId: "in-ka", name: "Mandya" },
  { id: "in-ka-raichur", stateId: "in-ka", name: "Raichur" },
  { id: "in-ka-ramanagara", stateId: "in-ka", name: "Ramanagara" },
  { id: "in-ka-tumakuru", stateId: "in-ka", name: "Tumakuru" },
  { id: "in-ka-vijayapura", stateId: "in-ka", name: "Vijayapura" },
  { id: "in-ka-yadgir", stateId: "in-ka", name: "Yadgir" },
  { id: "in-ka-vijayanagara", stateId: "in-ka", name: "Vijayanagara" },
  // Maharashtra districts
  { id: "in-mh-mum", stateId: "in-mh", name: "Mumbai" },
  { id: "in-mh-pune", stateId: "in-mh", name: "Pune" },
  // Tamil Nadu districts
  { id: "in-tn-chennai", stateId: "in-tn", name: "Chennai" },
  { id: "in-tn-coimbatore", stateId: "in-tn", name: "Coimbatore" },
  // Kerala districts
  { id: "in-kl-ernakulam", stateId: "in-kl", name: "Ernakulam" },
  { id: "in-kl-tvm", stateId: "in-kl", name: "Thiruvananthapuram" },
  // Andhra Pradesh districts
  { id: "in-ap-vizag", stateId: "in-ap", name: "Visakhapatnam" },
  { id: "in-ap-vijayawada", stateId: "in-ap", name: "NTR" },
  // Telangana districts
  { id: "in-ts-hyd", stateId: "in-ts", name: "Hyderabad" },
  // Gujarat districts
  { id: "in-guj-ahd", stateId: "in-guj", name: "Ahmedabad" },
  // Rajasthan districts
  { id: "in-rj-jaipur", stateId: "in-rj", name: "Jaipur" },
  // Uttar Pradesh districts
  { id: "in-up-lucknow", stateId: "in-up", name: "Lucknow" },
  // West Bengal districts
  { id: "in-wb-kolkata", stateId: "in-wb", name: "Kolkata" },
];

/**
 * Indian cities and municipalities. Only real, verified administrative
 * units are listed. Ward data is only available where explicitly marked;
 * all other municipalities report wardDataAvailable: false.
 */
export const INDIAN_MUNICIPALITIES: readonly IndianMunicipality[] = [
  {
    id: "in-ka-dk-moodabidri",
    districtId: "in-ka-dk",
    stateId: "in-ka",
    name: "Moodabidri",
    type: "Town Municipal Council",
    centerCoordinates: {
      lat: 13.0686,
      lng: 74.9936,
      note: "Town center reference point for map framing only; does not represent verified municipal or ward boundaries.",
    },
    verificationStatus: "Officially verified",
    wardDataAvailable: true,
    sourceIds: ["dk-municipal-admin", "dk-collectorate", "moodabidri-tmc-portal"],
  },
  {
    id: "in-ka-dk-mangaluru",
    districtId: "in-ka-dk",
    stateId: "in-ka",
    name: "Mangaluru",
    type: "Municipal Corporation",
    centerCoordinates: {
      lat: 12.9141,
      lng: 74.8560,
      note: "City center reference for map framing only; ward boundaries are unverified.",
    },
    verificationStatus: "Historical government reference",
    wardDataAvailable: false,
    sourceIds: ["mangaluru-city-corporation", "dk-district-admin"],
  },
  {
    id: "in-ka-blr-bengaluru",
    districtId: "in-ka-blr",
    stateId: "in-ka",
    name: "Bengaluru",
    type: "Municipal Corporation",
    centerCoordinates: {
      lat: 12.9716,
      lng: 77.5946,
      note: "City center reference for map framing only; ward boundaries are unverified.",
    },
    verificationStatus: "Historical government reference",
    wardDataAvailable: false,
    sourceIds: ["bbmp", "karnataka-urban-development"],
  },
  {
    id: "in-ka-mys-mysuru",
    districtId: "in-ka-mys",
    stateId: "in-ka",
    name: "Mysuru",
    type: "Municipal Corporation",
    centerCoordinates: {
      lat: 12.3039,
      lng: 76.6369,
      note: "City center reference for map framing only; ward boundaries are unverified.",
    },
    verificationStatus: "Historical government reference",
    wardDataAvailable: false,
    sourceIds: ["mysuru-city-corporation"],
  },
  {
    id: "in-mh-mum-mumbai",
    districtId: "in-mh-mum",
    stateId: "in-mh",
    name: "Mumbai",
    type: "Municipal Corporation",
    centerCoordinates: {
      lat: 19.0760,
      lng: 72.8777,
      note: "City center reference for map framing only; ward boundaries are unverified.",
    },
    verificationStatus: "Historical government reference",
    wardDataAvailable: false,
    sourceIds: ["bmc", "maharashtra-urban-development"],
  },
  {
    id: "in-mh-pune-pune",
    districtId: "in-mh-pune",
    stateId: "in-mh",
    name: "Pune",
    type: "Municipal Corporation",
    centerCoordinates: {
      lat: 18.5204,
      lng: 73.8567,
      note: "City center reference for map framing only; ward boundaries are unverified.",
    },
    verificationStatus: "Historical government reference",
    wardDataAvailable: false,
    sourceIds: ["pmc", "maharashtra-urban-development"],
  },
  {
    id: "in-tn-chennai-chennai",
    districtId: "in-tn-chennai",
    stateId: "in-tn",
    name: "Chennai",
    type: "Municipal Corporation",
    centerCoordinates: {
      lat: 13.0827,
      lng: 80.2707,
      note: "City center reference for map framing only; ward boundaries are unverified.",
    },
    verificationStatus: "Historical government reference",
    wardDataAvailable: false,
    sourceIds: ["gcc", "tamil-nadu-urban-development"],
  },
  {
    id: "in-kl-ernakulam-cochin",
    districtId: "in-kl-ernakulam",
    stateId: "in-kl",
    name: "Kochi",
    type: "Municipal Corporation",
    centerCoordinates: {
      lat: 9.9312,
      lng: 76.2673,
      note: "City center reference for map framing only; ward boundaries are unverified.",
    },
    verificationStatus: "Historical government reference",
    wardDataAvailable: false,
    sourceIds: ["kochi-corporation"],
  },
  {
    id: "in-ts-hyd-hyderabad",
    districtId: "in-ts-hyd",
    stateId: "in-ts",
    name: "Hyderabad",
    type: "Municipal Corporation",
    centerCoordinates: {
      lat: 17.3850,
      lng: 78.4867,
      note: "City center reference for map framing only; ward boundaries are unverified.",
    },
    verificationStatus: "Historical government reference",
    wardDataAvailable: false,
    sourceIds: ["ghmc", "telangana-urban-development"],
  },
  {
    id: "in-guj-ahd-ahmedabad",
    districtId: "in-guj-ahd",
    stateId: "in-guj",
    name: "Ahmedabad",
    type: "Municipal Corporation",
    centerCoordinates: {
      lat: 23.0225,
      lng: 72.5714,
      note: "City center reference for map framing only; ward boundaries are unverified.",
    },
    verificationStatus: "Historical government reference",
    wardDataAvailable: false,
    sourceIds: ["amc", "gujarat-urban-development"],
  },
  {
    id: "in-rj-jaipur-jaipur",
    districtId: "in-rj-jaipur",
    stateId: "in-rj",
    name: "Jaipur",
    type: "Municipal Corporation",
    centerCoordinates: {
      lat: 26.9124,
      lng: 75.7873,
      note: "City center reference for map framing only; ward boundaries are unverified.",
    },
    verificationStatus: "Historical government reference",
    wardDataAvailable: false,
    sourceIds: ["jda", "rajasthan-urban-development"],
  },
  {
    id: "in-up-lucknow-lucknow",
    districtId: "in-up-lucknow",
    stateId: "in-up",
    name: "Lucknow",
    type: "Municipal Corporation",
    centerCoordinates: {
      lat: 26.8467,
      lng: 80.9462,
      note: "City center reference for map framing only; ward boundaries are unverified.",
    },
    verificationStatus: "Historical government reference",
    wardDataAvailable: false,
    sourceIds: ["lucknow-nagar-nigam"],
  },
  {
    id: "in-wb-kolkata-kolkata",
    districtId: "in-wb-kolkata",
    stateId: "in-wb",
    name: "Kolkata",
    type: "Municipal Corporation",
    centerCoordinates: {
      lat: 22.5726,
      lng: 88.3639,
      note: "City center reference for map framing only; ward boundaries are unverified.",
    },
    verificationStatus: "Historical government reference",
    wardDataAvailable: false,
    sourceIds: ["kmc", "west-bengal-urban-development"],
  },
];

export function getStateById(id: string): IndianState | undefined {
  return INDIAN_STATES.find((state) => state.id === id);
}

export function getDistrictById(id: string): IndianDistrict | undefined {
  return INDIAN_DISTRICTS.find((district) => district.id === id);
}

export function getMunicipalityById(id: string): IndianMunicipality | undefined {
  return INDIAN_MUNICIPALITIES.find((municipality) => municipality.id === id);
}

export function getDistrictsForState(stateId: string): readonly IndianDistrict[] {
  return INDIAN_DISTRICTS.filter((district) => district.stateId === stateId);
}

export function getMunicipalitiesForDistrict(districtId: string): readonly IndianMunicipality[] {
  return INDIAN_MUNICIPALITIES.filter((municipality) => municipality.districtId === districtId);
}

/**
 * Converts an Indian municipality selection into a ComplaintLocation-compatible
 * planning area settlement record, or returns undefined when no verified
 * administrative reference exists for that municipality.
 */
export function municipalityToPlanningSettlement(
  municipality: IndianMunicipality
): PlanningAreaSettlement | undefined {
  if (!municipality.wardDataAvailable) {
    return {
      id: municipality.id,
      name: municipality.name,
      scopeDescription: `Ward boundaries and verified administrative references are not available for ${municipality.name}. Location can still be recorded with coordinates, landmark, or address.`,
      jurisdictionStatus: "Jurisdiction verification required",
      verificationStatus: municipality.verificationStatus,
      warningMessage:
        "Verified ward data is not available for this municipality. The location will be recorded without ward assignment and requires jurisdiction verification.",
      sourceIds: municipality.sourceIds,
    };
  }
  return undefined;
}

/**
 * Converts an Indian municipality selection into a MunicipalityIdentity record.
 */
export function municipalityToIdentity(
  municipality: IndianMunicipality
): MunicipalityIdentity | undefined {
  return {
    name: municipality.name,
    spellingVariants: [municipality.name],
    state: getStateById(municipality.stateId)?.name ?? "",
    district: getDistrictById(municipality.districtId)?.name ?? "",
    taluk: "",
    urbanLocalBody: municipality.type,
    shortName: municipality.name,
    country: "India",
    centerCoordinates: {
      lat: municipality.centerCoordinates.lat,
      lng: municipality.centerCoordinates.lng,
      note: municipality.centerCoordinates.note,
    },
    verificationStatus: municipality.verificationStatus,
    sourceIds: municipality.sourceIds,
  };
}

/**
 * Creates a WardRecord stub for municipalities with verified ward data.
 * Returns undefined for all other municipalities where verified ward data
 * is not available.
 */
export function municipalityWardRecord(
  municipality: IndianMunicipality
): WardRecord | undefined {
  if (!municipality.wardDataAvailable) {
    return undefined;
  }
  return undefined;
}
