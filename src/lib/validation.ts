import type { ComplaintLocation, ComplaintSeverity } from "@/types";
import type { InterfaceLanguage } from "@/services/interfaceLanguage";
import { translateInterfaceText } from "@/services/interfaceTranslations";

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

export function validateImageFile(
  file: File,
  language: InterfaceLanguage = "en"
): string | null {
  if (
    !ACCEPTED_IMAGE_TYPES.includes(
      file.type as (typeof ACCEPTED_IMAGE_TYPES)[number]
    )
  ) {
    const message = `"${file.name}" is not a supported image format. Use JPG, PNG, or WebP.`;
    return language === "kn"
      ? `“${file.name}” ಬೆಂಬಲಿತ ಚಿತ್ರ ಸ್ವರೂಪವಲ್ಲ. JPG, PNG ಅಥವಾ WebP ಬಳಸಿ.`
      : message;
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return language === "kn"
      ? `“${file.name}” 5 MB ಗಾತ್ರದ ಮಿತಿಯನ್ನು ಮೀರಿದೆ.`
      : `"${file.name}" exceeds the 5 MB file size limit.`;
  }
  return null;
}

export function validateImageDataUrl(
  dataUrl: string,
  language: InterfaceLanguage = "en"
): string | null {
  const match =
    /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(
      dataUrl
    );
  if (!match) {
    return translateInterfaceText("Upload a valid JPG, PNG, or WebP image.", language);
  }

  const padding = match[2].endsWith("==")
    ? 2
    : match[2].endsWith("=")
      ? 1
      : 0;
  const sizeBytes = Math.floor((match[2].length * 3) / 4) - padding;
  if (sizeBytes > MAX_IMAGE_SIZE_BYTES) {
    return translateInterfaceText("The image exceeds the 5 MB file size limit.", language);
  }
  if (sizeBytes === 0) {
    return translateInterfaceText("The image file is empty.", language);
  }
  return null;
}

export function validateComplaintForm(
  values: ComplaintFormValues,
  location: ComplaintLocation,
  language: InterfaceLanguage = "en"
): ComplaintFormErrors {
  const errors: {
    title?: string;
    description?: string;
    categoryId?: string;
    location?: string;
  } = {};

  const trimmedTitle = values.title.trim();
  if (!trimmedTitle) {
    errors.title =
      language === "kn" ? "ದೂರಿನ ಚಿಕ್ಕ ಶೀರ್ಷಿಕೆಯನ್ನು ನಮೂದಿಸಿ." : "Enter a short complaint title.";
  } else if (trimmedTitle.length < 8) {
    errors.title =
      language === "kn"
        ? "ಶೀರ್ಷಿಕೆ ಕನಿಷ್ಠ 8 ಅಕ್ಷರಗಳಿರಬೇಕು."
        : "Title must be at least 8 characters.";
  }

  const trimmedDescription = values.description.trim();
  if (!trimmedDescription) {
    errors.description =
      language === "kn"
        ? "ಸಮಸ್ಯೆ ಮತ್ತು ಅದರ ಪರಿಣಾಮವನ್ನು ವಿವರಿಸಿ."
        : "Describe the problem and its impact.";
  } else if (trimmedDescription.length < 20) {
    errors.description =
      language === "kn"
        ? "ಸಿಬ್ಬಂದಿ ಪರಿಶೀಲಿಸಲು ಕನಿಷ್ಠ 20 ಅಕ್ಷರಗಳನ್ನು ನಮೂದಿಸಿ."
        : "Provide at least 20 characters so municipal staff can review the issue.";
  }

  if (!values.categoryId) {
    errors.categoryId =
      language === "kn"
        ? "ನಾಗರಿಕ ಸೇವೆಯ ವರ್ಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ."
        : "Select a civic service category.";
  }

  const hasLocationDetail =
    location.wardNumber !== null ||
    location.localityReferenceId !== null ||
    location.coordinates !== null ||
    location.landmarkOrAddress.trim().length >= 4 ||
    Boolean(location.address && location.address.trim().length >= 4);

  if (!hasLocationDetail) {
    errors.location =
      language === "kn"
        ? "ವಾರ್ಡ್, ಹಿಂದಿನ ಸ್ಥಳದ ಉಲ್ಲೇಖ, ನಕ್ಷೆ ಪಿನ್ ಅಥವಾ ಹತ್ತಿರದ ಗುರುತನ್ನು ನೀಡಿ."
        : "Select a ward, historical locality, map pin, or enter a nearby landmark.";
  }

  return errors;
}
