import { JURISDICTION_VERIFICATION_WARNING } from "@/data/moodabidri";
import type {
  AIAnalysisResult,
  Complaint,
  DemoNotification,
  ResolutionEvidence,
} from "@/types";

export const SYNTHETIC_DEMO_AI_ANALYSES: readonly AIAnalysisResult[] = [
  {
    id: "ai-demo-1",
    complaintId: "cmp-demo-101",
    isSyntheticDemo: true,
    verificationLabel: "Synthetic demonstration data",
    disclaimer:
      "Synthetic demonstration preview only. AI suggestions assist municipal review and do not replace officer judgment.",
    suggestedCategoryId: "cat-drainage-stormwater",
    suggestedSeverity: "High",
    priorityExplanation:
      "Synthetic preview: Blocked stormwater channel alongside a primary town road may increase localized waterlogging during rain.",
    extractedInfo: [
      "Historical locality reference: Masthikatte Road (Ward 14)",
      "Reported issue: Silted roadside stormwater drain",
    ],
    evidenceSummary:
      "Demonstration record simulating visual evidence of silt and debris obstruction near a road edge.",
    confidence: null,
    uncertainOrMissingInfo: [
      "Live AI model inference not yet connected; confidence omitted until backend AI service is active.",
      "Drain length and culvert ownership require field inspection.",
    ],
    suggestedServiceGroup: "Stormwater & Drainage Operations Group",
    humanReviewStatus: "Pending Officer Review",
    generatedAt: "2026-12-03T09:16:00+05:30",
  },
];

export const SYNTHETIC_DEMO_RESOLUTIONS: readonly ResolutionEvidence[] = [
  {
    id: "res-demo-1",
    complaintId: "cmp-demo-102",
    isSyntheticDemo: true,
    verificationLabel: "Synthetic demonstration data",
    originalPhotoUrl: "",
    originalPhotoAlt: "Synthetic placeholder for original streetlight issue photo",
    resolutionPhotoUrl: "",
    resolutionPhotoAlt: "Synthetic placeholder for repaired streetlight photo",
    originalLocationLabel: "Pilipanjara Road (Ward 1 — Historical reference)",
    resolutionLocationLabel: null,
    submittedAt: "2026-12-03T16:40:00+05:30",
    officerSummary:
      "Synthetic demo note: Replaced faulty fixture and verified evening illumination.",
    verificationStatus: "Awaiting Citizen Verification",
    discrepancies: [
      {
        id: "disc-demo-1",
        field: "Location",
        summary:
          "Resolution coordinate metadata was not supplied; flagged for human review.",
        requiresHumanReview: true,
      },
    ],
  },
];

export const SYNTHETIC_DEMO_COMPLAINTS: readonly Complaint[] = [
  {
    id: "cmp-demo-101",
    referenceNumber: "DEMO-MDB-2026-0101",
    isSyntheticDemo: true,
    verificationLabel: "Synthetic demonstration data",
    title: "Silted stormwater drain near Masthikatte Road junction",
    description:
      "Synthetic demonstration complaint: Roadside stormwater channel is obstructed with silt and dry leaves, causing runoff across the pedestrian edge.",
    categoryId: "cat-drainage-stormwater",
    status: "Under Review",
    severity: "High",
    assignedServiceGroup: "Stormwater & Drainage Operations Group",
    location: {
      wardNumber: 14,
      localityReferenceId: "loc-ward-14-masthikatte-road",
      localityDisplayLabel: "Masthikatte Road (Ward 14 — Historical reference)",
      planningAreaSettlementId: "lpa-moodabidri-municipal",
      landmarkOrAddress: "Near Masthikatte Road commercial stretch, Moodabidri",
      coordinates: { lat: 13.0689, lng: 74.9942 },
      jurisdictionStatus: "Moodabidri TMC (Historical Ward Reference)",
      jurisdictionMessage:
        "Matched to historical Ward 14 locality reference. Current boundaries await verification.",
    },
    photoUrls: [],
    photoAlts: [],
    submittedAt: "2026-12-03T09:15:00+05:30",
    updatedAt: "2026-12-03T10:05:00+05:30",
    slaTargetHours: 48,
    slaPolicyStatus: "Configurable demonstration target",
    timeline: [
      {
        id: "evt-101-1",
        timestamp: "2026-12-03T09:15:00+05:30",
        status: "Submitted",
        actorRole: "Citizen",
        actorLabel: "Demo Citizen",
        summary: "Submitted synthetic demonstration complaint.",
      },
      {
        id: "evt-101-2",
        timestamp: "2026-12-03T10:05:00+05:30",
        status: "Under Review",
        actorRole: "Municipal Officer",
        actorLabel: "Demo Officer",
        summary: "Queued for field inspection by Stormwater & Drainage Operations Group.",
      },
    ],
    aiAnalysisId: "ai-demo-1",
    resolutionEvidenceId: null,
    reporterLabel: "Demo Citizen",
  },
  {
    id: "cmp-demo-102",
    referenceNumber: "DEMO-MDB-2026-0102",
    isSyntheticDemo: true,
    verificationLabel: "Synthetic demonstration data",
    title: "Non-functioning streetlight along Pilipanjara Road",
    description:
      "Synthetic demonstration complaint: Two consecutive pole lamps remain unlit after dusk near residential access lane.",
    categoryId: "cat-street-lighting",
    status: "Resolved",
    severity: "Moderate",
    assignedServiceGroup: "Public Street Lighting Group",
    location: {
      wardNumber: 1,
      localityReferenceId: "loc-ward-1-pilipanjara-road",
      localityDisplayLabel: "Pilipanjara Road (Ward 1 — Historical reference)",
      planningAreaSettlementId: "lpa-moodabidri-municipal",
      landmarkOrAddress: "Pilipanjara Road residential stretch, Moodabidri",
      coordinates: { lat: 13.0712, lng: 74.9918 },
      jurisdictionStatus: "Moodabidri TMC (Historical Ward Reference)",
      jurisdictionMessage:
        "Matched to historical Ward 1 locality reference. Current boundaries await verification.",
    },
    photoUrls: [],
    photoAlts: [],
    submittedAt: "2026-12-02T18:20:00+05:30",
    updatedAt: "2026-12-03T16:40:00+05:30",
    slaTargetHours: 48,
    slaPolicyStatus: "Configurable demonstration target",
    timeline: [
      {
        id: "evt-102-1",
        timestamp: "2026-12-02T18:20:00+05:30",
        status: "Submitted",
        actorRole: "Citizen",
        actorLabel: "Demo Citizen",
        summary: "Submitted synthetic demonstration complaint.",
      },
      {
        id: "evt-102-2",
        timestamp: "2026-12-03T16:40:00+05:30",
        status: "Resolved",
        actorRole: "Municipal Officer",
        actorLabel: "Demo Officer",
        summary: "Resolution note submitted; awaiting citizen verification.",
      },
    ],
    aiAnalysisId: null,
    resolutionEvidenceId: "res-demo-1",
    reporterLabel: "Demo Citizen",
  },
  {
    id: "cmp-demo-103",
    referenceNumber: "DEMO-MDB-2026-0103",
    isSyntheticDemo: true,
    verificationLabel: "Synthetic demonstration data",
    title: "Road surface damage near Padumarnadu approach stretch",
    description:
      "Synthetic demonstration complaint illustrating a location inside the wider Local Planning Area that requires jurisdiction verification before assignment.",
    categoryId: "cat-roads-footpaths",
    status: "Submitted",
    severity: "Moderate",
    assignedServiceGroup: null,
    location: {
      wardNumber: null,
      localityReferenceId: null,
      localityDisplayLabel: "Parts of Padumarnadu village (Local Planning Area)",
      planningAreaSettlementId: "lpa-padumarnadu",
      landmarkOrAddress: "Padumarnadu approach road, Moodabidri LPA",
      coordinates: { lat: 13.058, lng: 75.008 },
      jurisdictionStatus: "Local Planning Area (Outside Verified TMC Boundary)",
      jurisdictionMessage: JURISDICTION_VERIFICATION_WARNING,
    },
    photoUrls: [],
    photoAlts: [],
    submittedAt: "2026-12-03T14:10:00+05:30",
    updatedAt: "2026-12-03T14:10:00+05:30",
    slaTargetHours: 72,
    slaPolicyStatus: "Configurable demonstration target",
    timeline: [
      {
        id: "evt-103-1",
        timestamp: "2026-12-03T14:10:00+05:30",
        status: "Submitted",
        actorRole: "Citizen",
        actorLabel: "Demo Citizen",
        summary: "Submitted synthetic complaint flagged for jurisdiction verification.",
      },
    ],
    aiAnalysisId: null,
    resolutionEvidenceId: null,
    reporterLabel: "Demo Citizen",
  },
];

export const SYNTHETIC_DEMO_NOTIFICATIONS: readonly DemoNotification[] = [
  {
    id: "notif-demo-1",
    complaintId: "cmp-demo-102",
    referenceNumber: "DEMO-MDB-2026-0102",
    title: "Resolution awaiting your verification",
    message:
      "Synthetic demo alert: Officer submitted a resolution update for Pilipanjara Road streetlight.",
    createdAt: "2026-12-03T16:40:00+05:30",
    read: false,
    isSyntheticDemo: true,
  },
];
