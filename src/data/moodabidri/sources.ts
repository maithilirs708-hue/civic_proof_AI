import type { SourceReference } from "@/types";

export const MOODABIDRI_SOURCES: readonly SourceReference[] = [
  {
    id: "dk-municipal-admin",
    title: "Dakshina Kannada District — Municipal Administration",
    publisher: "District Administration, Dakshina Kannada (NIC)",
    url: "https://dk.nic.in/en/municipal-administration/",
    sourceDate: "Official district portal reference",
    verificationStatus: "Officially verified",
    notes:
      "Confirms Moodabidri Town Municipal Council under Dakshina Kannada district urban local body listings.",
  },
  {
    id: "dk-district-maps",
    title: "Dakshina Kannada District Maps",
    publisher: "District Administration, Dakshina Kannada (NIC)",
    url: "https://dk.nic.in/en/map-of-district/",
    sourceDate: "Official district portal reference",
    verificationStatus: "Officially verified",
    notes:
      "District-level administrative map reference for Dakshina Kannada taluks including Moodabidri.",
  },
  {
    id: "dk-collectorate",
    title: "Dakshina Kannada Collectorate",
    publisher: "District Administration, Dakshina Kannada (NIC)",
    url: "https://dk.nic.in/en/collectorate/",
    sourceDate: "Official district portal reference",
    verificationStatus: "Officially verified",
    notes: "Official district collectorate and administrative authority reference.",
  },
  {
    id: "moodabidri-tmc-portal",
    title: "Moodabidri Town Municipal Council Official Website (District-listed)",
    publisher: "Moodabidri Town Municipal Council",
    url: "http://www.moodbidritown.mrc.gov.in",
    sourceDate: "District-listed portal URL",
    verificationStatus: "Awaiting verification",
    notes:
      "Listed by Dakshina Kannada district portal; current ward delimitation and department directory require live verification.",
  },
  {
    id: "kla-works-2022",
    title: "Karnataka Legislative Council Unstarred Question 781 (727) — Moodabidri Municipal Works Record",
    publisher: "Karnataka Legislature (kla.kar.nic.in)",
    url: "https://kla.kar.nic.in/council/Replies/unstarred/20092022/usq781%28727%29%2820092022%29.pdf",
    sourceDate: "2022-09-20",
    verificationStatus: "Historical government reference",
    notes:
      "Documents numbered wards and associated locality references in municipal works records; locality labels are not official ward names.",
  },
  {
    id: "census-india-mudbidri",
    title: "Census of India — Town and Ward Records (Mudbidri TMC)",
    publisher: "Office of the Registrar General & Census Commissioner, India",
    url: "https://censusindia.mha.gov.in/nada/index.php/catalog/6766",
    sourceDate: "Historical Census catalog record",
    verificationStatus: "Historical government reference",
    notes:
      "Historically documents 23 numbered wards for Mudbidri Town Municipal Council; current delimitation status requires official confirmation.",
  },
];

export const SOURCE_MAP: Readonly<Record<string, SourceReference>> = Object.fromEntries(
  MOODABIDRI_SOURCES.map((source) => [source.id, source])
);
