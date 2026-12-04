"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  ShieldAlert,
} from "lucide-react";
import {
  CIVIC_SERVICE_CATEGORIES,
  getCategoryById,
} from "@/data/moodabidri";
import { validateComplaintForm, type ComplaintFormErrors } from "@/lib/validation";
import { useDemoStore } from "@/services/demoStore";
import { uploadImage } from "@/services/apiUpload";
import type { Complaint, ComplaintLocation, ComplaintSeverity } from "@/types";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { ErrorState } from "@/components/ui/States";
import {
  ImageUpload,
  type UploadedPhotoItem,
} from "@/components/complaints/ImageUpload";
import {
  LocationSelector,
  buildComplaintLocation,
} from "@/components/complaints/LocationSelector";

const INITIAL_LOCATION: ComplaintLocation = buildComplaintLocation({
  planningAreaSettlementId: null,
  wardNumber: null,
  localityReferenceId: null,
  landmarkOrAddress: "",
  coordinates: null,
  outsideManualFlag: false,
});

const SEVERITY_OPTIONS: readonly ComplaintSeverity[] = [
  "Low",
  "Moderate",
  "High",
  "Urgent",
];

export default function CitizenReportPage() {
  const { createComplaint } = useDemoStore();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [severity, setSeverity] = useState<ComplaintSeverity>("Moderate");
  const [photos, setPhotos] = useState<readonly UploadedPhotoItem[]>([]);
  const [location, setLocation] = useState<ComplaintLocation>(INITIAL_LOCATION);

  const [errors, setErrors] = useState<ComplaintFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedComplaint, setSubmittedComplaint] =
    useState<Complaint | null>(null);

  const selectedCategory = getCategoryById(categoryId);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    const validationErrors = validateComplaintForm(
      {
        title,
        description,
        categoryId,
        severity,
        landmarkOrAddress: location.landmarkOrAddress,
      },
      location
    );

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 250));
      const photoUrls = await Promise.all(
        photos.map(async (photo) => {
          const blob = await (await fetch(photo.dataUrl)).blob();
          return uploadImage(
            new File([blob], photo.name, { type: blob.type || "image/jpeg" })
          );
        })
      );
      const created = await createComplaint({
        title,
        description,
        categoryId,
        severity,
        location,
        photoUrls,
        photoAlts: photos.map((p) => `Citizen upload: ${p.name}`),
        reporterLabel: "Demo Citizen",
      });
      setSubmittedComplaint(created);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Unable to save your report to the CivicProof API. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStartAnother = () => {
    setTitle("");
    setDescription("");
    setCategoryId("");
    setSeverity("Moderate");
    setPhotos([]);
    setLocation(INITIAL_LOCATION);
    setErrors({});
    setSubmitError(null);
    setSubmittedComplaint(null);
  };

  return (
    <AppShell showSidebar>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="neutral">Synthetic demonstration workflow</Badge>
              <Badge tone="lime">Moodabidri TMC</Badge>
            </div>
            <h1 className="mt-2 font-heading text-2xl font-bold text-charcoal sm:text-3xl">
              Report a civic problem
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-muted">
              Provide a clear description, photo evidence, and Moodabidri
              location details. Unverified ward boundaries are never
              auto-assigned.
            </p>
          </div>

          <Link
            href="/citizen"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 text-xs font-medium text-charcoal hover:bg-surface-muted"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to My complaints</span>
          </Link>
        </div>

        {submittedComplaint ? (
          <Card className="border-emerald-deep/30 bg-surface p-6 sm:p-8">
            <div role="status" aria-live="polite" className="space-y-4">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-soft text-forest">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <Badge tone="neutral">Synthetic demo reference ID</Badge>
                  <h2 className="mt-2 font-heading text-xl font-bold text-charcoal">
                    Complaint recorded: {submittedComplaint.referenceNumber}
                  </h2>
                  <p className="mt-1 text-sm text-slate-muted">
                    Your report is saved to the backend and is available in
                    your Citizen Portal and Complaint Tracking view.
                  </p>
                </div>
              </div>

              <dl className="grid gap-3 rounded-xl border border-border-subtle bg-ivory p-4 text-xs sm:grid-cols-3">
                <div>
                  <dt className="font-medium text-slate-muted">Title</dt>
                  <dd className="mt-0.5 font-semibold text-charcoal">
                    {submittedComplaint.title}
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-muted">Location</dt>
                  <dd className="mt-0.5 font-semibold text-charcoal">
                    {submittedComplaint.location.localityDisplayLabel}
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-muted">
                    Jurisdiction Status
                  </dt>
                  <dd className="mt-0.5 font-semibold text-charcoal">
                    {submittedComplaint.location.jurisdictionStatus}
                  </dd>
                </div>
              </dl>

              {submittedComplaint.location.jurisdictionStatus !==
              "Moodabidri TMC (Historical Ward Reference)" ? (
                <div className="flex items-center gap-2 rounded-lg border border-[var(--civic-warning-border)] bg-[var(--civic-warning-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--civic-warning-text)]">
                  <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{submittedComplaint.location.jurisdictionMessage}</span>
                </div>
              ) : null}

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href={`/complaints/${submittedComplaint.id}`}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-forest px-4 text-sm font-semibold text-ivory transition-colors hover:bg-forest-hover"
                >
                  <span>Track this complaint</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/citizen"
                  className="inline-flex h-10 items-center rounded-lg border border-border bg-ivory px-4 text-sm font-medium text-charcoal hover:bg-surface-muted"
                >
                  <span>View My complaints</span>
                </Link>
                <Button variant="ghost" onClick={handleStartAnother}>
                  Submit another report
                </Button>
              </div>
            </div>
          </Card>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            {submitError ? <ErrorState description={submitError} /> : null}

            {Object.keys(errors).length > 0 ? (
              <div
                role="alert"
                className="rounded-xl border border-[var(--civic-danger-border)] bg-[var(--civic-danger-bg)] p-4 text-xs text-[var(--civic-danger-text)]"
              >
                <p className="font-semibold">
                  Please review the highlighted fields before submitting:
                </p>
                <ul className="mt-1 list-disc space-y-0.5 pl-4">
                  {Object.entries(errors)
                    .filter(([, error]) => error)
                    .map(([field, error]) => (
                      <li key={field}>{error}</li>
                    ))}
                </ul>
              </div>
            ) : null}

            <Card>
              <CardHeader
                title="1. Problem details"
                description="Use plain, specific language so field staff can understand what needs repair."
              />

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="complaint-title"
                    className="block text-sm font-medium text-charcoal"
                  >
                    Complaint title <span className="text-[var(--civic-danger-text)]">*</span>
                  </label>
                  <input
                    id="complaint-title"
                    type="text"
                    value={title}
                    onChange={(event) => {
                      setTitle(event.target.value);
                      if (errors.title) {
                        setErrors((prev) => ({ ...prev, title: undefined }));
                      }
                    }}
                    aria-invalid={Boolean(errors.title)}
                    aria-describedby={
                      errors.title ? "complaint-title-error" : undefined
                    }
                    placeholder="e.g., Blocked stormwater drain overflowing onto Masthikatte Road"
                    className="mt-1.5 h-10 w-full rounded-lg border border-border bg-ivory px-3 text-sm text-charcoal placeholder:text-slate-muted/70"
                  />
                  {errors.title ? (
                    <p
                      id="complaint-title-error"
                      className="mt-1 text-xs font-medium text-[var(--civic-danger-text)]"
                    >
                      {errors.title}
                    </p>
                  ) : null}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="complaint-category"
                      className="block text-sm font-medium text-charcoal"
                    >
                      Civic service category{" "}
                      <span className="text-[var(--civic-danger-text)]">*</span>
                    </label>
                    <select
                      id="complaint-category"
                      value={categoryId}
                      onChange={(event) => {
                        setCategoryId(event.target.value);
                        if (errors.categoryId) {
                          setErrors((prev) => ({
                            ...prev,
                            categoryId: undefined,
                          }));
                        }
                      }}
                      aria-invalid={Boolean(errors.categoryId)}
                      aria-describedby={
                        errors.categoryId ? "complaint-category-error" : undefined
                      }
                      className="mt-1.5 h-10 w-full rounded-lg border border-border bg-ivory px-3 text-sm text-charcoal"
                    >
                      <option value="">Select a civic service category</option>
                      {CIVIC_SERVICE_CATEGORIES.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                    {errors.categoryId ? (
                      <p
                        id="complaint-category-error"
                        className="mt-1 text-xs font-medium text-[var(--civic-danger-text)]"
                      >
                        {errors.categoryId}
                      </p>
                    ) : null}
                    {selectedCategory ? (
                      <p className="mt-1.5 text-xs text-slate-muted">
                        {selectedCategory.description} (Routes to{" "}
                        <span className="font-medium text-charcoal">
                          {selectedCategory.functionalServiceGroup}
                        </span>
                        )
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor="complaint-severity"
                      className="block text-sm font-medium text-charcoal"
                    >
                      Reported urgency
                    </label>
                    <select
                      id="complaint-severity"
                      value={severity}
                      onChange={(event) =>
                        setSeverity(event.target.value as ComplaintSeverity)
                      }
                      className="mt-1.5 h-10 w-full rounded-lg border border-border bg-ivory px-3 text-sm text-charcoal"
                    >
                      {SEVERITY_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    <p className="mt-1.5 text-xs text-slate-muted">
                      Helps prioritize review; municipal officers verify final
                      priority.
                    </p>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="complaint-description"
                    className="block text-sm font-medium text-charcoal"
                  >
                    Detailed description{" "}
                    <span className="text-[var(--civic-danger-text)]">*</span>
                  </label>
                  <textarea
                    id="complaint-description"
                    rows={4}
                    value={description}
                    onChange={(event) => {
                      setDescription(event.target.value);
                      if (errors.description) {
                        setErrors((prev) => ({
                          ...prev,
                          description: undefined,
                        }));
                      }
                    }}
                    aria-invalid={Boolean(errors.description)}
                    aria-describedby={
                      errors.description
                        ? "complaint-description-error"
                        : undefined
                    }
                    placeholder="Describe what happened, how long it has persisted, and any safety hazards for pedestrians or vehicles."
                    className="mt-1.5 w-full rounded-lg border border-border bg-ivory p-3 text-sm text-charcoal placeholder:text-slate-muted/70"
                  />
                  {errors.description ? (
                    <p
                      id="complaint-description-error"
                      className="mt-1 text-xs font-medium text-[var(--civic-danger-text)]"
                    >
                      {errors.description}
                    </p>
                  ) : null}
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader
                title="2. Photographic evidence"
                description="Upload clear photos of the issue so officers can verify site conditions before and after repair."
              />
              <ImageUpload photos={photos} onChange={setPhotos} />
            </Card>

            <Card>
              <CardHeader
                title="3. Moodabidri location &amp; jurisdiction check"
                description="Select a historical ward or locality if known, or drop a pin on OpenStreetMap."
              />
              <LocationSelector
                value={location}
                onChange={(next) => {
                  setLocation(next);
                  if (errors.location) {
                    setErrors((prev) => ({ ...prev, location: undefined }));
                  }
                }}
                error={errors.location}
              />
            </Card>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface p-4">
              <p className="text-xs text-slate-muted">
                Submitting saves this synthetic demonstration report to the
                CivicProof backend. Uploaded images are stored by the backend.
              </p>
              <div className="flex items-center gap-3">
                <Link
                  href="/citizen"
                  className="inline-flex h-10 items-center rounded-lg border border-border bg-ivory px-4 text-sm font-medium text-charcoal hover:bg-surface-muted"
                >
                  Cancel
                </Link>
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                      <span>Submitting demo report...</span>
                    </>
                  ) : (
                    <span>Submit complaint</span>
                  )}
                </Button>
              </div>
            </div>
          </form>
        )}
      </div>
    </AppShell>
  );
}
