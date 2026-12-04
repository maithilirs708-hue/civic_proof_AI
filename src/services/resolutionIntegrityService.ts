import type { Complaint, DiscrepancyFlag } from "@/types";
import type { SubmitResolutionInput } from "@/services/contracts";

export function evaluateResolutionEvidence(
  complaint: Complaint,
  input: SubmitResolutionInput,
  submittedAt: string
): readonly DiscrepancyFlag[] {
  const discrepancies: DiscrepancyFlag[] = [];
  const idPrefix = `disc-${complaint.id}-${Date.parse(submittedAt)}`;

  if (!input.resolutionCoordinates) {
    discrepancies.push({
      id: `${idPrefix}-location`,
      field: "Location",
      summary:
        "No map coordinates were supplied for this resolution; a person must confirm that it matches the reported site.",
      requiresHumanReview: true,
    });
  }

  if (
    complaint.location.jurisdictionStatus !==
    "Moodabidri TMC (Historical Ward Reference)"
  ) {
    discrepancies.push({
      id: `${idPrefix}-scope`,
      field: "Scope",
      summary:
        "The complaint location needs jurisdiction verification before municipal responsibility is assumed.",
      requiresHumanReview: true,
    });
  }

  if (complaint.photoUrls.length === 0) {
    discrepancies.push({
      id: `${idPrefix}-evidence`,
      field: "Evidence Clarity",
      summary:
        "No original complaint photograph is available for side-by-side comparison. Image contents are not automatically analyzed.",
      requiresHumanReview: true,
    });
  }

  const originalLabel = complaint.location.landmarkOrAddress.trim().toLowerCase();
  const resolutionLabel = input.resolutionLocationLabel?.trim().toLowerCase();
  if (originalLabel && resolutionLabel && originalLabel !== resolutionLabel) {
    discrepancies.push({
      id: `${idPrefix}-label`,
      field: "Location",
      summary:
        "The reported and resolution location labels differ; confirm the relationship manually.",
      requiresHumanReview: true,
    });
  }

  return discrepancies;
}
