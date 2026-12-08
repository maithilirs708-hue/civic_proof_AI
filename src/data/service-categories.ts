import type { CivicServiceCategory } from "@/types";

export const CIVIC_SERVICE_CATEGORIES: readonly CivicServiceCategory[] = [
  {
    id: "cat-roads-footpaths",
    slug: "roads-and-footpaths",
    name: "Roads and footpaths",
    description:
      "Potholes, damaged road surfaces, broken kerbs, unsafe pedestrian walkways, and carriageway obstructions.",
    functionalServiceGroup: "Roadway & Footpath Maintenance Group",
    isOfficialDepartmentName: false,
    demoSlaTargetHours: 72,
    slaPolicyStatus: "Configurable demonstration target",
  },
  {
    id: "cat-drainage-stormwater",
    slug: "drainage-and-stormwater",
    name: "Drainage and stormwater",
    description:
      "Blocked roadside drains, stormwater overflow, culvert silting, and monsoon waterlogging spots.",
    functionalServiceGroup: "Stormwater & Drainage Operations Group",
    isOfficialDepartmentName: false,
    demoSlaTargetHours: 48,
    slaPolicyStatus: "Configurable demonstration target",
  },
  {
    id: "cat-solid-waste",
    slug: "solid-waste-management",
    name: "Solid waste management",
    description:
      "Missed waste collection, overflowing public bins, uncollected roadside dumping, and segregation gaps.",
    functionalServiceGroup: "Solid Waste Collection & Sanitation Group",
    isOfficialDepartmentName: false,
    demoSlaTargetHours: 24,
    slaPolicyStatus: "Configurable demonstration target",
  },
  {
    id: "cat-water-supply",
    slug: "water-supply",
    name: "Water supply",
    description:
      "Pipeline leaks, broken public taps, supply interruptions, and low-pressure distribution complaints.",
    functionalServiceGroup: "Water Distribution Maintenance Group",
    isOfficialDepartmentName: false,
    demoSlaTargetHours: 36,
    slaPolicyStatus: "Configurable demonstration target",
  },
  {
    id: "cat-street-lighting",
    slug: "street-lighting",
    name: "Street lighting",
    description:
      "Non-functioning streetlights, flickering poles, damaged junction boxes, and unlit pedestrian stretches.",
    functionalServiceGroup: "Public Street Lighting Group",
    isOfficialDepartmentName: false,
    demoSlaTargetHours: 48,
    slaPolicyStatus: "Configurable demonstration target",
  },
  {
    id: "cat-public-sanitation",
    slug: "public-sanitation",
    name: "Public sanitation",
    description:
      "Public toilet maintenance, open wastewater stagnation, and hygiene concerns around civic amenities.",
    functionalServiceGroup: "Public Sanitation & Hygiene Group",
    isOfficialDepartmentName: false,
    demoSlaTargetHours: 24,
    slaPolicyStatus: "Configurable demonstration target",
  },
  {
    id: "cat-parks-public-spaces",
    slug: "parks-and-public-spaces",
    name: "Parks and public spaces",
    description:
      "Damaged park seating, overgrown civic grounds, broken fencing, and unsafe public recreation areas.",
    functionalServiceGroup: "Parks & Public Grounds Group",
    isOfficialDepartmentName: false,
    demoSlaTargetHours: 96,
    slaPolicyStatus: "Configurable demonstration target",
  },
  {
    id: "cat-public-infrastructure",
    slug: "public-infrastructure",
    name: "Public infrastructure",
    description:
      "Damaged bus shelters, civic signage, retaining walls, public railings, and shared municipal assets.",
    functionalServiceGroup: "Civic Infrastructure Works Group",
    isOfficialDepartmentName: false,
    demoSlaTargetHours: 72,
    slaPolicyStatus: "Configurable demonstration target",
  },
  {
    id: "cat-other-civic-issues",
    slug: "other-civic-issues",
    name: "Other civic issues",
    description:
      "Civic concerns that do not clearly fit another supported service category and need officer routing.",
    functionalServiceGroup: "Civic Issues Review & Routing Group",
    isOfficialDepartmentName: false,
    demoSlaTargetHours: 72,
    slaPolicyStatus: "Configurable demonstration target",
  },
];

export const FUNCTIONAL_SERVICE_GROUPS: readonly string[] = Array.from(
  new Set(CIVIC_SERVICE_CATEGORIES.map((category) => category.functionalServiceGroup))
);

export function getCategoryById(
  id: string
): CivicServiceCategory | undefined {
  return CIVIC_SERVICE_CATEGORIES.find((category) => category.id === id);
}

/**
 * Normalizes a search query for case-insensitive, diacritic-insensitive
 * matching across complaint reference numbers, titles, and location text.
 */
export function normalizeSearchQuery(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[^\w\s]/g, "");
}
