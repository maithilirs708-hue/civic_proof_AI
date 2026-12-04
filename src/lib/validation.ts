import type { ComplaintLocation, ComplaintSeverity } from "@/types";

export interface ComplaintFormValues {
  readonly title: string;
  readonly description: string;
  readonly categoryId: string;
  readonly severity: ComplaintSeverity;
  readonly landmarkOrAddress: string;
}

export interface ComplaintFormErrors {
  readonly title?: string;
  readonly description?: string;
  readonly categoryId?: string;
  readonly location?: string;
}

export const MAX_UPLOAD_IMAGES = 3;
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export function validateImageFile(file: File): string | null {
  if (
    !ACCEPTED_IMAGE_TYPES.includes(
      file.type as (typeof ACCEPTED_IMAGE_TYPES)[number]
    )
  ) {
    return `"${file.name}" is not a supported image format. Use JPG, PNG, or WebP.`;
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return `"${file.name}" exceeds the 5 MB file size limit.`;
  }
  return null;
}

export function validateImageDataUrl(dataUrl: string): string | null {
  const match =
    /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(
      dataUrl
    );
  if (!match) {
    return "Upload a valid JPG, PNG, or WebP image.";
  }

  const padding = match[2].endsWith("==")
    ? 2
    : match[2].endsWith("=")
      ? 1
      : 0;
  const sizeBytes = Math.floor((match[2].length * 3) / 4) - padding;
  if (sizeBytes > MAX_IMAGE_SIZE_BYTES) {
    return "The image exceeds the 5 MB file size limit.";
  }
  if (sizeBytes === 0) {
    return "The image file is empty.";
  }
  return null;
}

export function validateComplaintForm(
  values: ComplaintFormValues,
  location: ComplaintLocation
): ComplaintFormErrors {
  const errors: {
    title?: string;
    description?: string;
    categoryId?: string;
    location?: string;
  } = {};

  const trimmedTitle = values.title.trim();
  if (!trimmedTitle) {
    errors.title = "Enter a short complaint title.";
  } else if (trimmedTitle.length < 8) {
    errors.title = "Title must be at least 8 characters.";
  }

  const trimmedDescription = values.description.trim();
  if (!trimmedDescription) {
    errors.description = "Describe the problem and its impact.";
  } else if (trimmedDescription.length < 20) {
    errors.description =
      "Provide at least 20 characters so municipal staff can review the issue.";
  }

  if (!values.categoryId) {
    errors.categoryId = "Select a civic service category.";
  }

  const hasLocationDetail =
    location.wardNumber !== null ||
    location.localityReferenceId !== null ||
    location.coordinates !== null ||
    location.landmarkOrAddress.trim().length >= 4;

  if (!hasLocationDetail) {
    errors.location =
      "Select a ward, historical locality, map pin, or enter a nearby landmark.";
  }

  return errors;
}
