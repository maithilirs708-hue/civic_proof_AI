"use client";

import React, { useId, useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, Trash2, Upload } from "lucide-react";
import {
  MAX_UPLOAD_IMAGES,
  validateImageFile,
} from "@/lib/validation";
import { Button } from "@/components/ui/Button";
import {
  useInterfaceLanguage,
  type InterfaceLanguage,
} from "@/services/interfaceLanguage";

export interface UploadedPhotoItem {
  readonly id: string;
  readonly name: string;
  readonly dataUrl: string;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Could not read image preview."));
      }
    };
    reader.onerror = () => reject(new Error("Failed to read selected file."));
    reader.readAsDataURL(file);
  });
}

export function ImageUpload({
  photos,
  onChange,
  maxImages = MAX_UPLOAD_IMAGES,
  title = "Upload site photographs (optional)",
  description,
  copyLanguage = "en",
}: {
  readonly photos: readonly UploadedPhotoItem[];
  readonly onChange: (next: readonly UploadedPhotoItem[]) => void;
  readonly maxImages?: number;
  readonly title?: string;
  readonly description?: string;
  readonly copyLanguage?: InterfaceLanguage;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isReading, setIsReading] = useState(false);
  const instanceId = useId();
  const { language, t } = useInterfaceLanguage();
  const inputId = `${instanceId}-image-input`;
  const titleId = `${instanceId}-image-title`;
  const descriptionId = `${instanceId}-image-description`;
  const errorId = `${instanceId}-image-error`;

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setErrorMessage(null);

    const remainingSlots = maxImages - photos.length;
    if (remainingSlots <= 0) {
      setErrorMessage(
        `You can attach up to ${maxImages} photograph${maxImages > 1 ? "s" : ""} here.`
      );
      return;
    }

    const selected = Array.from(fileList).slice(0, remainingSlots);
    const errors: string[] = [];
    const validFiles: File[] = [];

    for (const file of selected) {
      const validationError = validateImageFile(file);
      if (validationError) {
        errors.push(validationError);
      } else {
        validFiles.push(file);
      }
    }

    if (fileList.length > remainingSlots) {
      errors.push(
        `Only ${remainingSlots} additional photo${remainingSlots > 1 ? "s" : ""} could be added (maximum ${maxImages}).`
      );
    }

    if (validFiles.length > 0) {
      setIsReading(true);
      try {
        const loaded = await Promise.all(
          validFiles.map(async (file, idx) => ({
            id: `photo-${Date.now()}-${idx}`,
            name: file.name,
            dataUrl: await readFileAsDataUrl(file),
          }))
        );
        onChange([...photos, ...loaded]);
      } catch {
        errors.push("One or more image previews could not be loaded.");
      } finally {
        setIsReading(false);
      }
    }

    if (errors.length > 0) {
      setErrorMessage(errors.join(" "));
    }

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const handleRemove = (id: string) => {
    setErrorMessage(null);
    onChange(photos.filter((photo) => photo.id !== id));
  };

  return (
    <div
      role="group"
      aria-labelledby={titleId}
      aria-describedby={`${descriptionId}${errorMessage ? ` ${errorId}` : ""}`}
      aria-busy={isReading}
      className="space-y-3"
    >
      <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-dashed border-border bg-ivory p-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-soft text-forest">
            <ImagePlus className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p id={titleId} className="text-sm font-medium text-charcoal" lang={copyLanguage}>
              {title}
            </p>
            <p id={descriptionId} className="text-xs text-slate-muted" lang={copyLanguage}>
              {description ??
                `JPG, PNG, or WebP up to 5 MB each (maximum ${maxImages} photos). Previews remain in this page until submission.`}
            </p>
          </div>
        </div>

        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple={maxImages > 1}
          aria-label={title}
          aria-describedby={descriptionId}
          onChange={(event) => void handleFiles(event.target.files)}
          className="sr-only"
        />
        <Button
          variant="outline"
          size="sm"
          aria-controls={inputId}
          aria-busy={isReading}
          disabled={isReading || photos.length >= maxImages}
          onClick={() => inputRef.current?.click()}
        >
          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
          <span lang={language}>
            {isReading ? t("upload.reading") : t("upload.choose")}
          </span>
        </Button>
      </div>

      {errorMessage ? (
        <p
          id={errorId}
          role="alert"
          lang="en"
          className="rounded-lg border border-[var(--civic-danger-border)] bg-[var(--civic-danger-bg)] px-3 py-2 text-xs font-medium text-[var(--civic-danger-text)]"
        >
          {errorMessage}
        </p>
      ) : null}

      {photos.length > 0 ? (
        <div
          className="grid gap-3 sm:grid-cols-3"
          aria-label={t("upload.selectedPhotos")}
          lang={language}
        >
          {photos.map((photo) => (
            <div
              key={photo.id}
              className="overflow-hidden rounded-xl border border-border bg-surface"
            >
              <div className="relative h-36 w-full bg-surface-muted">
                <Image
                  src={photo.dataUrl}
                  alt={`Preview of ${photo.name}`}
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
              <div className="flex items-center justify-between gap-2 px-3 py-2">
                <span className="truncate text-xs text-charcoal">
                  {photo.name}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemove(photo.id)}
                  aria-label={`${t("upload.remove")} ${photo.name}`}
                  lang={language}
                  className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md text-slate-muted transition-colors hover:bg-[var(--civic-danger-bg)] hover:text-[var(--civic-danger-text)]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
