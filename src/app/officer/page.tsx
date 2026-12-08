"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ClipboardCheck,
  MapPin,
  Search,
  ShieldAlert,
} from "lucide-react";
import {
  CIVIC_SERVICE_CATEGORIES,
  FUNCTIONAL_SERVICE_GROUPS,
  getCategoryById,
  normalizeSearchQuery,
} from "@/data/service-categories";
import {
  getDistrictById,
  getMunicipalityById,
  getStateById,
} from "@/data/india-locations";
import { formatShortDate } from "@/lib/formatters";
import { isJurisdictionVerified } from "@/lib/jurisdiction";
import { useDemoStore } from "@/services/demoStore";
import { uploadImage } from "@/services/apiUpload";
import { useAuth } from "@/services/authContext";
import type {
  Complaint,
  ComplaintStatus,
  HumanReviewStatus,
  OfficerPriority,
} from "@/types";
import type { UploadedPhotoItem } from "@/components/complaints/ImageUpload";
import { ImageUpload } from "@/components/complaints/ImageUpload";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/ui/States";
import { StatusBadge } from "@/components/complaints/StatusBadge";
import {
  LocationPickerMap,
  MapDirectionsLinks,
  type MapCoordinates,
} from "@/components/maps/LocationPickerMap";
import { CoordinateInputFields } from "@/components/maps/CoordinateInputFields";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

const STATUSES: readonly ComplaintStatus[] = [
  "Submitted",
  "Under Review",
  "Assigned",
  "In Progress",
  "Resolved",
  "Reopened",
];

const PRIORITIES: readonly OfficerPriority[] = [
  "Routine",
  "Standard",
  "High",
  "Urgent",
];

const REVIEW_STATUSES: readonly HumanReviewStatus[] = [
  "Pending Officer Review",
  "Accepted by Officer",
  "Modified by Officer",
  "Dismissed by Officer",
];

function isActiveComplaint(complaint: Complaint): boolean {
  return complaint.status !== "Resolved";
}

function OfficerPriorityBadge({
  priority,
}: {
  readonly priority: OfficerPriority | null;
}) {
  const { text } = useInterfaceLanguage();
  return (
    <Badge tone={priority === "Urgent" || priority === "High" ? "warning" : "neutral"}>
      {text(`Officer priority: ${priority ?? "Unassigned"}`)}
    </Badge>
  );
}

function OfficerAnalysisReview({
  complaint,
}: {
  readonly complaint: Complaint;
}) {
  const { text } = useInterfaceLanguage();
  const { aiAnalyses, updateAnalysisReview } = useDemoStore();
  const analysis = aiAnalyses.find(
    (item) => item.complaintId === complaint.id
  );
  const analysisVersion = analysis
    ? [
        analysis.analysisStatus,
        analysis.humanReviewStatus,
        analysis.officerCategoryOverrideId ?? "",
        analysis.officerSeverityOverride ?? "",
        analysis.officerReviewedAt ?? "",
        analysis.officerReviewNote ?? "",
      ].join(":")
    : "missing";
  const initialDraft = {
    version: analysisVersion,
    decision: analysis?.humanReviewStatus ?? "Pending Officer Review",
    categoryId:
      analysis?.officerCategoryOverrideId ??
      analysis?.suggestedCategoryId ??
      complaint.categoryId,
    severity:
      analysis?.officerSeverityOverride ??
      analysis?.suggestedSeverity ??
      "Medium",
    note: analysis?.officerReviewNote ?? "",
  };
  const [savedDraft, setSavedDraft] = useState(initialDraft);
  const draft =
    savedDraft.version === analysisVersion ? savedDraft : initialDraft;
  const [notice, setNotice] = useState<{
    readonly version: string;
    readonly message: string;
  } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  if (!analysis) {
    return (
      <Card>
        <CardHeader title={text("Advisory analysis review")} />
        <p className="text-sm text-slate-muted">
          {text("No analysis record is available. Review the complaint manually.")}
        </p>
      </Card>
    );
  }

  const saveReview = async () => {
    setIsSaving(true);
    setNotice(null);
    try {
      const selectedCategory =
        draft.decision === "Accepted by Officer"
          ? analysis.suggestedCategoryId
          : draft.decision === "Modified by Officer"
            ? draft.categoryId
            : null;
      const selectedSeverity =
        draft.decision === "Accepted by Officer"
          ? analysis.suggestedSeverity
          : draft.decision === "Modified by Officer"
            ? draft.severity
            : null;
      const updated = await updateAnalysisReview(
        analysis.id,
        draft.decision,
        draft.note || undefined,
        selectedCategory,
        selectedSeverity
      );
      const version = updated
        ? [
            updated.analysisStatus,
            updated.humanReviewStatus,
            updated.officerCategoryOverrideId ?? "",
            updated.officerSeverityOverride ?? "",
            updated.officerReviewedAt ?? "",
            updated.officerReviewNote ?? "",
          ].join(":")
        : analysisVersion;
      setSavedDraft({
        ...draft,
        version,
      });
      setNotice({
        version,
        message: updated
          ? text("Human review saved to the CivicProof backend.")
          : text("The analysis record could not be found."),
      });
    } catch (error) {
      setNotice({
        version: analysisVersion,
        message:
          error instanceof Error
            ? text(error.message)
            : text("The review could not be saved."),
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader
        title={text("Advisory analysis review")}
        description={text("Deterministic demo suggestions only; not a live AI result or official decision.")}
        action={<Badge tone="neutral">{text(analysis.humanReviewStatus)}</Badge>}
      />
      <div className="space-y-4 text-sm">
        <div className="grid gap-3 rounded-lg border border-border-subtle bg-ivory p-3 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium text-slate-muted">
              {text("Citizen-reported category")}
            </p>
            <p className="mt-1 font-semibold text-charcoal">
              {text(getCategoryById(complaint.categoryId)?.name ?? "Not available")}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-muted">
              {text("Advisory category suggestion")}
            </p>
            <p className="mt-1 font-semibold text-charcoal">
              {analysis.suggestedCategoryId
                ? text(getCategoryById(analysis.suggestedCategoryId)?.name ??
                  "Not available")
                : text("No suggestion")}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-muted">
              {text("Citizen-reported severity")}
            </p>
            <p className="mt-1 font-semibold text-charcoal">
              {text(complaint.severity)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-muted">
              {text("Advisory severity suggestion")}
            </p>
            <p className="mt-1 font-semibold text-charcoal">
              {text(analysis.suggestedSeverity ?? "No suggestion")}
            </p>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-slate-muted">
          {text(analysis.categoryExplanation)} {text(analysis.priorityExplanation)}
        </p>
        <div className="grid gap-2 rounded-lg border border-border-subtle bg-ivory p-3 text-xs text-slate-muted sm:grid-cols-2">
          <p>
            {text("Category heuristic score:")}{" "}
            {analysis.categoryConfidenceScore === null
              ? text("Unavailable")
              : `${Math.round(analysis.categoryConfidenceScore * 100)}%`}
          </p>
          <p>
            {text("Severity heuristic score:")}{" "}
            {analysis.severityConfidenceScore === null
              ? text("Unavailable")
              : `${Math.round(analysis.severityConfidenceScore * 100)}%`}
          </p>
          {analysis.alternativeCategoryId ? (
            <p className="sm:col-span-2">
              {text("Alternative category to verify:")}{" "}
              {text(getCategoryById(analysis.alternativeCategoryId)?.name ??
                "Not available")}
            </p>
          ) : null}
          <p className="sm:col-span-2">
            {text("These scores are uncalibrated rule indicators, not probabilities or verified facts.")}
          </p>
        </div>
        {analysis.relatedComplaints.length > 0 ? (
          <div className="rounded-lg border border-border-subtle p-3 text-xs">
            <p className="font-medium text-charcoal">
              {text("Possible related reports — verify manually; no complaints are merged.")}
            </p>
            <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-muted">
              {analysis.relatedComplaints.map((match) => (
                <li key={match.referenceNumber}>
                  {match.referenceNumber} (
                  {Math.round(match.similarityScore * 100)}% {text("heuristic similarity")}):{" "}
                  {text(match.reason)}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {analysis.severityDimensions.length > 0 ? (
          <div className="text-xs text-slate-muted">
            <p className="font-medium text-charcoal">{text("Urgency dimensions checked")}</p>
            <ul className="mt-1 list-disc space-y-1 pl-4">
              {analysis.severityDimensions.map((dimension) => (
                <li key={dimension.id}>
                  {text(dimension.label)}: {text(dimension.status)}
                  {dimension.evidence.length
                    ? ` (${dimension.evidence.map((item) => item.matchedText).join(", ")})`
                    : ""}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {analysis.clarificationQuestions.length > 0 ? (
          <div className="text-xs text-slate-muted">
            <p className="font-medium text-charcoal">
              {text("Clarification questions")}
            </p>
            <ul className="mt-1 list-disc space-y-1 pl-4">
              {analysis.clarificationQuestions.map((question) => (
                <li key={question}>{text(question)}</li>
              ))}
            </ul>
          </div>
        ) : null}
        {analysis.explainability?.uncertain.length ? (
          <div className="text-xs text-slate-muted">
            <p className="font-medium text-charcoal">{text("Known uncertainties")}</p>
            <ul className="mt-1 list-disc space-y-1 pl-4">
              {analysis.explainability.uncertain.map((item) => (
                <li key={item}>{text(item)}</li>
              ))}
            </ul>
          </div>
        ) : null}
        {analysis.explainability?.officerVerification.length ? (
          <div className="text-xs text-slate-muted">
            <p className="font-medium text-charcoal">{text("Officer verification")}</p>
            <ul className="mt-1 list-disc space-y-1 pl-4">
              {analysis.explainability.officerVerification.map((item) => (
                <li key={item}>{text(item)}</li>
              ))}
            </ul>
          </div>
        ) : null}

        <div>
          <label
            htmlFor="officer-analysis-decision"
            className="block text-xs font-medium text-charcoal"
          >
            {text("Human review decision")}
          </label>
          <select
            id="officer-analysis-decision"
            value={draft.decision}
            onChange={(event) =>
              setSavedDraft({
                ...draft,
                decision: event.target.value as HumanReviewStatus,
              })
            }
            className="mt-1.5 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-charcoal"
          >
            {REVIEW_STATUSES.map((status) => (
              <option key={status} value={status}>
                {text(status)}
              </option>
            ))}
          </select>
        </div>

        {draft.decision === "Modified by Officer" ? (
          <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="officer-review-category"
              className="block text-xs font-medium text-charcoal"
            >
              {text("Officer-assessed category")}
            </label>
            <select
              id="officer-review-category"
              value={draft.categoryId}
              onChange={(event) =>
                setSavedDraft({ ...draft, categoryId: event.target.value })
              }
              className="mt-1.5 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-charcoal"
            >
              {CIVIC_SERVICE_CATEGORIES.map((category) => (
                <option key={category.id} value={category.id}>
                  {text(category.name)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="officer-review-severity"
              className="block text-xs font-medium text-charcoal"
            >
              {text("Officer-assessed severity")}
            </label>
            <select
              id="officer-review-severity"
              value={draft.severity}
              onChange={(event) =>
                setSavedDraft({
                  ...draft,
                  severity: event.target.value as
                    | "Low"
                    | "Medium"
                    | "High"
                    | "Critical",
                })
              }
              className="mt-1.5 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-charcoal"
            >
              {["Low", "Medium", "High", "Critical"].map((severity) => (
                <option key={severity} value={severity}>
                  {text(severity)}
                </option>
              ))}
            </select>
          </div>
          </div>
        ) : null}

        <div>
          <label
            htmlFor="officer-review-note"
            className="block text-xs font-medium text-charcoal"
          >
            {text("Officer review note")}
          </label>
          <textarea
            id="officer-review-note"
            value={draft.note}
            onChange={(event) =>
              setSavedDraft({ ...draft, note: event.target.value })
            }
            rows={3}
            maxLength={500}
            placeholder={text("Explain any modified or dismissed suggestion.")}
            className="mt-1.5 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-charcoal"
          />
        </div>

        {analysis.officerCategoryOverrideId ? (
          <p className="rounded-lg border border-emerald-deep/20 bg-emerald-soft px-3 py-2 text-xs text-forest">
            {text("Human-reviewed category:")}{" "}
            {text(getCategoryById(analysis.officerCategoryOverrideId)?.name ?? "")}
          </p>
        ) : null}
        {analysis.officerSeverityOverride ? (
          <p className="rounded-lg border border-emerald-deep/20 bg-emerald-soft px-3 py-2 text-xs text-forest">
            {text(`Officer-assessed severity: ${analysis.officerSeverityOverride}. The original advisory suggestion remains unchanged.`)}
          </p>
        ) : null}
        {notice?.version === analysisVersion ? (
          <p role="status" className="text-xs text-charcoal">
            {text(notice.message)}
          </p>
        ) : null}
        <Button onClick={() => void saveReview()} disabled={isSaving}>
          <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
          {text(isSaving ? "Saving review..." : "Save human review")}
        </Button>
      </div>
    </Card>
  );
}

function OfficerResolutionForm({
  complaint,
}: {
  readonly complaint: Complaint;
}) {
  const { submitResolution } = useDemoStore();
  const { text } = useInterfaceLanguage();
  const [photos, setPhotos] = useState<readonly UploadedPhotoItem[]>([]);
  const [locationLabel, setLocationLabel] = useState(
    complaint.location.landmarkOrAddress ||
      complaint.location.localityDisplayLabel
  );
  const [coordinates, setCoordinates] = useState<MapCoordinates | null>(
    complaint.location.coordinates
  );
  const [coordinatesInvalid, setCoordinatesInvalid] = useState(false);
  const [summary, setSummary] = useState("");
  const [message, setMessage] = useState("");
  const [messageIsError, setMessageIsError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setMessage("");
    if (coordinatesInvalid) {
      setMessageIsError(true);
      setMessage(text("Enter a valid latitude and longitude, or clear both fields."));
      document.getElementById("resolution-latitude")?.focus();
      return;
    }
    if (photos.length !== 1) {
      setMessageIsError(true);
      setMessage(text("Upload one resolution photo before submitting."));
      return;
    }
    if (summary.trim().length < 10) {
      setMessageIsError(true);
      setMessage(text("Describe the completed work in at least 10 characters."));
      return;
    }
    setIsSubmitting(true);
    try {
      const photoBlob = await (await fetch(photos[0].dataUrl)).blob();
      const resolutionPhotoUrl = await uploadImage(
        new File([photoBlob], photos[0].name, {
          type: photoBlob.type || "image/jpeg",
        })
      );
      const evidence = await submitResolution({
        complaintId: complaint.id,
        resolutionPhotoUrl,
        resolutionPhotoAlt: `${text("Resolution evidence:")} ${photos[0].name}`,
        resolutionLocationLabel: locationLabel.trim() || null,
        resolutionCoordinates: coordinates,
        officerSummary: summary,
      });
      setMessage(
        evidence.verificationStatus === "Awaiting Citizen Verification"
          ? text("Resolution submitted. It is awaiting citizen verification.")
          : text("Resolution submitted with a human-review warning; the citizen can inspect the evidence.")
      );
      setMessageIsError(false);
      setPhotos([]);
      setSummary("");
    } catch (error) {
      setMessageIsError(true);
      setMessage(
        error instanceof Error
        ? text(error.message)
        : text("Resolution evidence could not be submitted.")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader
        title={text("Submit resolution evidence")}
        description={text("A photo, work summary, and location details are saved in MongoDB as resolution evidence.")}
      />
      <div className="space-y-4" aria-busy={isSubmitting}>
        <ImageUpload
          photos={photos}
          onChange={setPhotos}
          maxImages={1}
          title={text("Upload resolution photograph (required)")}
          description={text("One JPG, PNG, or WebP up to 5 MB. No automated image-content analysis is performed.")}
        />
        <div>
          <label
            htmlFor="resolution-summary"
            className="block text-sm font-medium text-charcoal"
          >
            {text("Work completed")} <span aria-hidden="true" className="text-[var(--civic-danger-text)]">*</span>
          </label>
          <textarea
            id="resolution-summary"
            value={summary}
            onChange={(event) => setSummary(event.target.value)}
            rows={4}
            maxLength={500}
            minLength={10}
            required
            aria-required="true"
            aria-invalid={Boolean(messageIsError && summary.trim().length < 10)}
            aria-describedby="resolution-summary-help"
            placeholder={text("Describe the work completed and what the citizen should review.")}
            className="mt-1.5 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-charcoal"
          />
          <p id="resolution-summary-help" className="mt-1 text-xs text-slate-muted">
            {text("Describe the work completed and what the citizen should review.")}
          </p>
        </div>
        <div>
          <label
            htmlFor="resolution-location"
            className="block text-sm font-medium text-charcoal"
          >
            {text("Resolution location label (optional)")}
          </label>
          <input
            id="resolution-location"
            value={locationLabel}
            onChange={(event) => setLocationLabel(event.target.value)}
            maxLength={200}
            className="mt-1.5 h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-charcoal"
          />
        </div>
        <div className="space-y-2">
          <p className="text-sm font-medium text-charcoal">
            {text("Resolution location pin (optional)")}
          </p>
          <p className="text-xs text-slate-muted">
            {text("Select the site if known. No ward boundaries are drawn, and a pin does not verify municipal jurisdiction.")}
          </p>
          <LocationPickerMap
            coordinates={coordinates}
            onSelectCoordinates={setCoordinates}
          />
          <CoordinateInputFields
            coordinates={coordinates}
            onChange={setCoordinates}
            onValidityChange={setCoordinatesInvalid}
            idPrefix="resolution"
          />
          {coordinates ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCoordinates(null)}
            >
              {text("Clear resolution pin")}
            </Button>
          ) : null}
        </div>
        {message ? (
          <p
            role={messageIsError ? "alert" : "status"}
            aria-live={messageIsError ? "assertive" : "polite"}
            className="text-sm text-charcoal"
          >
            {message}
          </p>
        ) : null}
        <Button onClick={() => void handleSubmit()} disabled={isSubmitting}>
          {text(isSubmitting ? "Submitting evidence..." : "Submit resolution evidence")}
        </Button>
      </div>
    </Card>
  );
}

function OfficerComplaintPanel({
  complaint,
}: {
  readonly complaint: Complaint;
}) {
  const { updateComplaint, resolutions } = useDemoStore();
  const { text } = useInterfaceLanguage();
  type OfficerDraft = {
    readonly version: string;
    readonly status: ComplaintStatus;
    readonly serviceGroup: string;
    readonly priority: OfficerPriority | "";
    readonly officerCategoryId: string;
    readonly note: string;
    readonly jurisdictionStatus: string;
    readonly jurisdictionMessage: string;
  };
  const initialDraft: OfficerDraft = {
    version: complaint.updatedAt,
    status: complaint.status,
    serviceGroup: complaint.assignedServiceGroup ?? "",
    priority: complaint.officerPriority ?? "",
    officerCategoryId: complaint.officerCategoryId ?? "",
    note: "",
    jurisdictionStatus: complaint.location.jurisdictionStatus,
    jurisdictionMessage: complaint.location.jurisdictionMessage,
  };
  const [savedDraft, setSavedDraft] = useState(initialDraft);
  const draft =
    savedDraft.version === complaint.updatedAt ? savedDraft : initialDraft;
  const [notice, setNotice] = useState<{
    readonly version: string;
    readonly message: string;
  } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const category = getCategoryById(complaint.categoryId);
  const jurisdictionNeedsReview =
    !isJurisdictionVerified(complaint.location.jurisdictionStatus);
  const elapsedHours =
    (new Date(complaint.updatedAt).getTime() -
      new Date(complaint.submittedAt).getTime()) /
    3_600_000;
  const demoTargetElapsed =
    isActiveComplaint(complaint) &&
    Number.isFinite(elapsedHours) &&
    elapsedHours > complaint.slaTargetHours;
  const latestResolution =
    complaint.resolutionEvidenceId === null
      ? undefined
      : resolutions.find(
          (item) => item.id === complaint.resolutionEvidenceId
        );

  const saveUpdate = async () => {
    setNotice(null);
    setIsSaving(true);
    try {
      const updated = await updateComplaint({
        complaintId: complaint.id,
        status: draft.status,
        assignedServiceGroup: draft.serviceGroup || null,
        officerPriority: draft.priority || null,
        officerCategoryId: draft.officerCategoryId || null,
        jurisdictionStatus: draft.jurisdictionStatus || undefined,
        jurisdictionMessage: draft.jurisdictionMessage || undefined,
        note: draft.note || undefined,
      });
      setSavedDraft({
        ...draft,
        version: updated.updatedAt,
        note: "",
      });
      setNotice({
        version: updated.updatedAt,
        message: text("Officer update saved to the CivicProof backend."),
      });
    } catch (error) {
      setNotice({
        version: complaint.updatedAt,
        message:
          error instanceof Error ? text(error.message) : text("The officer update failed."),
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="neutral">{complaint.referenceNumber}</Badge>
              {complaint.isSyntheticDemo ? (
                <Badge tone="neutral">{text("Synthetic demo")}</Badge>
              ) : (
                <Badge tone="emerald">{text("Real complaint")}</Badge>
              )}
              <StatusBadge status={complaint.status} />
            </div>
            <h2 className="mt-3 font-heading text-xl font-bold text-charcoal">
              {complaint.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-muted">
              {complaint.description}
            </p>
          </div>
          <Link
            href={`/complaints/${complaint.id}`}
            className="text-sm font-semibold text-forest underline-offset-4 hover:underline"
          >
            {text("Open citizen tracking")}
          </Link>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Badge tone="neutral">
            {text(`Citizen severity: ${complaint.severity}`)}
          </Badge>
          <OfficerPriorityBadge priority={complaint.officerPriority} />
          <Badge tone="neutral">
            {text(`Reported category: ${category?.name ?? "Not available"}`)}
          </Badge>
          <Badge tone={demoTargetElapsed ? "warning" : "neutral"}>
            {text(`Demo target: ${complaint.slaTargetHours}h`)}
            {demoTargetElapsed ? text(" exceeded at last update") : ""}
          </Badge>
        </div>
        <p className="mt-2 text-xs text-slate-muted">
          {text("SLA values are configurable demonstration targets, not official service guarantees.")}
        </p>

        {jurisdictionNeedsReview ? (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-[var(--civic-warning-border)] bg-[var(--civic-warning-bg)] p-3 text-xs text-[var(--civic-warning-text)]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>
              {text(complaint.location.jurisdictionMessage)} {text("Do not assign this case until jurisdiction is verified.")}
            </p>
          </div>
        ) : null}
      </Card>

      <Card>
        <CardHeader title={text("Reported location")} />
        <div className="space-y-3 text-xs">
          <div className="flex items-start gap-2">
            <MapPin
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-deep"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p className="font-semibold text-charcoal">
                {text(complaint.location.localityDisplayLabel)}
              </p>
              {complaint.location.address &&
              complaint.location.address !==
                complaint.location.localityDisplayLabel ? (
                <p className="text-charcoal">
                  <span className="font-medium text-slate-muted">
                    {text("Reported address")}:
                  </span>{" "}
                  {complaint.location.address}
                </p>
              ) : null}
              {complaint.location.landmarkOrAddress &&
              complaint.location.landmarkOrAddress !==
                complaint.location.localityDisplayLabel &&
              complaint.location.landmarkOrAddress !==
                complaint.location.address ? (
                <p className="text-slate-muted">
                  {complaint.location.landmarkOrAddress}
                </p>
              ) : null}
              {!complaint.location.address &&
              !complaint.location.landmarkOrAddress ? (
                <p className="text-slate-muted">
                  {text("No street address or landmark was recorded for this complaint.")}
                </p>
              ) : null}
              <p className="text-slate-muted">
                {text(`Jurisdiction: ${complaint.location.jurisdictionStatus}`)}
              </p>
            </div>
          </div>

          {complaint.location.coordinates ? (
            <div className="space-y-2.5 pt-1">
              <LocationPickerMap
                coordinates={complaint.location.coordinates}
                interactive={false}
                heightClass="h-56"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-[11px] text-slate-muted">
                  {text("Coordinates:")} {complaint.location.coordinates.lat},{" "}
                  {complaint.location.coordinates.lng}
                </p>
                <MapDirectionsLinks coordinates={complaint.location.coordinates} />
              </div>
            </div>
          ) : (
            <p className="rounded-lg border border-border-subtle bg-ivory p-3 text-slate-muted">
              {text("No map coordinates were pinned for this complaint.")}
            </p>
          )}
        </div>
      </Card>

      <Card>
        <CardHeader
          title={text("Officer assignment & operational priority")}
          description={text("Separate from citizen-reported severity and advisory analysis.")}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="officer-status"
              className="block text-xs font-medium text-charcoal"
            >
              {text("Workflow status")}
            </label>
            <select
              id="officer-status"
              value={draft.status}
              onChange={(event) =>
                setSavedDraft({
                  ...draft,
                  status: event.target.value as ComplaintStatus,
                })
              }
              className="mt-1.5 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-charcoal"
            >
              <option value={complaint.status}>{text(`${complaint.status} (current)`)}</option>
              {complaint.status === "Submitted" ? (
                <option value="Under Review">{text("Under Review")}</option>
              ) : null}
              {complaint.status === "Under Review" &&
              !jurisdictionNeedsReview ? (
                <option value="Assigned">{text("Assigned")}</option>
              ) : null}
              {!jurisdictionNeedsReview &&
              (complaint.status === "Assigned" ||
                complaint.status === "Reopened") ? (
                <option value="In Progress">{text("In Progress")}</option>
              ) : null}
            </select>
            {complaint.status === "Under Review" && jurisdictionNeedsReview ? (
              <p className="mt-1 text-[11px] text-[var(--civic-warning-text)]">
                {text("Assignment is locked until jurisdiction is verified.")}
              </p>
            ) : null}
          </div>
          <div>
            <label
              htmlFor="officer-service-group"
              className="block text-xs font-medium text-charcoal"
            >
              {text("Functional service group")}
            </label>
            <select
              id="officer-service-group"
              value={draft.serviceGroup}
              onChange={(event) =>
                setSavedDraft({ ...draft, serviceGroup: event.target.value })
              }
              disabled={jurisdictionNeedsReview}
              className="mt-1.5 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-charcoal disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-70"
            >
              <option value="">{text("Unassigned")}</option>
              {FUNCTIONAL_SERVICE_GROUPS.map((group) => (
                <option key={group} value={group}>
                  {text(group)}
                </option>
              ))}
            </select>
          </div>
          {jurisdictionNeedsReview ? (
          <div>
            <label
              htmlFor="officer-jurisdiction-status"
              className="block text-xs font-medium text-charcoal"
            >
              {text("Jurisdiction verification")}
            </label>
            <select
              id="officer-jurisdiction-status"
              value={draft.jurisdictionStatus}
              onChange={(event) =>
                setSavedDraft({
                  ...draft,
                  jurisdictionStatus: event.target.value,
                })
              }
              className="mt-1.5 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-charcoal"
            >
              <option value="Jurisdiction verification pending">{text("Jurisdiction verification pending")}</option>
              <option value="Jurisdiction verified">{text("Jurisdiction verified")}</option>
            </select>
            <p className="mt-1 text-[11px] text-slate-muted">
              {text("Confirm the responsible local authority before assigning this complaint.")}
            </p>
          </div>
          ) : null}
          <div>
            <label
              htmlFor="officer-priority"
              className="block text-xs font-medium text-charcoal"
            >
              {text("Officer operational priority")}
            </label>
            <select
              id="officer-priority"
              value={draft.priority}
              onChange={(event) =>
                setSavedDraft({
                  ...draft,
                  priority: event.target.value as OfficerPriority | "",
                })
              }
              className="mt-1.5 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-charcoal"
            >
              <option value="">{text("Not assigned")}</option>
              {PRIORITIES.map((item) => (
                <option key={item} value={item}>
                  {text(item)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="officer-category"
              className="block text-xs font-medium text-charcoal"
            >
              {text("Officer-assessed category (optional)")}
            </label>
            <select
              id="officer-category"
              value={draft.officerCategoryId}
              onChange={(event) =>
                setSavedDraft({
                  ...draft,
                  officerCategoryId: event.target.value,
                })
              }
              className="mt-1.5 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-charcoal"
            >
              <option value="">{text("Not separately assessed")}</option>
              {CIVIC_SERVICE_CATEGORIES.map((item) => (
                <option key={item.id} value={item.id}>
                  {text(item.name)}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-4">
          <label
            htmlFor="officer-status-note"
            className="block text-xs font-medium text-charcoal"
          >
            {text("Update note (optional)")}
          </label>
          <textarea
            id="officer-status-note"
            value={draft.note}
            onChange={(event) =>
              setSavedDraft({ ...draft, note: event.target.value })
            }
            rows={3}
            maxLength={500}
            placeholder={text("Add a note visible in the citizen tracking timeline.")}
            className="mt-1.5 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-charcoal"
          />
        </div>
        {notice?.version === complaint.updatedAt ? (
          <p role="status" className="mt-3 text-xs text-charcoal">
            {notice.message}
          </p>
        ) : null}
        <Button
          className="mt-4"
          onClick={() => void saveUpdate()}
          disabled={isSaving}
        >
          {text(isSaving ? "Saving update..." : "Save officer update")}
        </Button>
      </Card>

      <OfficerAnalysisReview complaint={complaint} />

      {complaint.status === "In Progress" || complaint.status === "Reopened" ? (
        <OfficerResolutionForm key={complaint.id} complaint={complaint} />
      ) : complaint.status === "Resolved" && latestResolution ? (
        <Card>
          <CardHeader
            title={text("Resolution evidence submitted")}
            description={text("The citizen tracking page contains the evidence comparison and response actions.")}
            action={
              <Badge
                tone={
                  latestResolution.verificationStatus ===
                  "Discrepancy Flagged for Human Review"
                    ? "warning"
                    : "neutral"
                }
              >
                {text(latestResolution.verificationStatus)}
              </Badge>
            }
          />
          <Link
            href={`/complaints/${complaint.id}`}
            className="text-sm font-semibold text-forest underline-offset-4 hover:underline"
          >
            {text("View resolution tracking")}
          </Link>
        </Card>
      ) : null}
    </div>
  );
}

export default function OfficerWorkbenchPage() {
  const { complaints, aiAnalyses, isLoading, storageWarning } = useDemoStore();
  const { user } = useAuth();
  const { language, text } = useInterfaceLanguage();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | ComplaintStatus>(
    "All"
  );
  const [stateFilter, setStateFilter] = useState("");
  const [districtFilter, setDistrictFilter] = useState("");
  const [municipalityFilter, setMunicipalityFilter] = useState("");
  const [wardFilter, setWardFilter] = useState("");
  const [localityFilter, setLocalityFilter] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const queue = useMemo(() => {
    const query = normalizeSearchQuery(search);
    return complaints
      .filter((complaint) => {
        if (categoryFilter && complaint.categoryId !== categoryFilter) {
          return false;
        }
        if (statusFilter !== "All" && complaint.status !== statusFilter) {
          return false;
        }
        if (
          stateFilter &&
          complaint.location.stateId !== stateFilter
        ) {
          return false;
        }
        if (
          districtFilter &&
          complaint.location.districtId !== districtFilter
        ) {
          return false;
        }
        if (
          municipalityFilter &&
          complaint.location.municipalityId !== municipalityFilter
        ) {
          return false;
        }
        if (
          wardFilter &&
          String(complaint.location.wardNumber ?? "") !== wardFilter
        ) {
          return false;
        }
        if (
          localityFilter &&
          complaint.location.localityReferenceId !== localityFilter
        ) {
          return false;
        }
        if (!query) return true;
        const searchable = normalizeSearchQuery(
          [
            complaint.referenceNumber,
            complaint.title,
            complaint.description,
            complaint.location.localityDisplayLabel,
            complaint.location.landmarkOrAddress,
          ].join(" ")
        );
        return searchable.includes(query);
      })
      .sort(
        (left, right) =>
          new Date(right.updatedAt).getTime() -
          new Date(left.updatedAt).getTime()
      );
  }, [
    categoryFilter,
    complaints,
    districtFilter,
    localityFilter,
    municipalityFilter,
    search,
    stateFilter,
    statusFilter,
    wardFilter,
  ]);
  const selectedComplaint =
    queue.find((item) => item.id === selectedId) ?? queue[0] ?? null;
  const pendingReviews = aiAnalyses.filter(
    (item) => item.humanReviewStatus === "Pending Officer Review"
  ).length;
  const unassignedCount = complaints.filter(
    (item) => item.status !== "Resolved" && !item.assignedServiceGroup
  ).length;
  const jurisdictionCount = complaints.filter(
    (item) => !isJurisdictionVerified(item.location.jurisdictionStatus)
  ).length;
  const wardOptions = Array.from(
    new Set(
      complaints
        .map((item) => item.location.wardNumber)
        .filter((ward): ward is number => ward !== null)
    )
  ).sort((left, right) => left - right);
  const localityOptions = Array.from(
    new Set(
      complaints
        .map((item) => item.location.localityReferenceId)
        .filter((id): id is string => id !== null)
    )
  );

  const stateOptions = Array.from(
    new Set(
      complaints
        .map((item) => item.location.stateId)
        .filter((id): id is string => id !== null)
    )
  )
    .map((id) => getStateById(id))
    .filter((state): state is NonNullable<ReturnType<typeof getStateById>> => state !== undefined)
    .sort((a, b) => a.name.localeCompare(b.name));

  const stateFilteredComplaints = stateFilter
    ? complaints.filter((item) => item.location.stateId === stateFilter)
    : complaints;

  const districtOptions = stateFilter
    ? Array.from(
        new Set(
          stateFilteredComplaints
            .map((item) => item.location.districtId)
            .filter((id): id is string => id !== null)
        )
      )
      .map((id) => getDistrictById(id))
      .filter(
        (district): district is NonNullable<ReturnType<typeof getDistrictById>> =>
          district !== undefined
      )
      .sort((a, b) => a.name.localeCompare(b.name))
    : [];

  const districtFilteredComplaints = districtFilter
    ? stateFilteredComplaints.filter((item) => item.location.districtId === districtFilter)
    : stateFilteredComplaints;

  const municipalityOptions = districtFilter
    ? Array.from(
        new Set(
          districtFilteredComplaints
            .map((item) => item.location.municipalityId)
            .filter((id): id is string => id !== null)
        )
      )
      .map((id) => getMunicipalityById(id))
      .filter(
        (municipality): municipality is NonNullable<ReturnType<typeof getMunicipalityById>> =>
          municipality !== undefined
      )
      .sort((a, b) => a.name.localeCompare(b.name))
    : [];

  const resetFilters = () => {
    setSearch("");
    setCategoryFilter("");
    setStatusFilter("All");
    setStateFilter("");
    setDistrictFilter("");
    setMunicipalityFilter("");
    setWardFilter("");
    setLocalityFilter("");
  };

  return (
    <AppShell showSidebar>
      <div className="space-y-6">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap gap-2">
              {user?.role === "Officer" ? (
                <Badge tone="emerald">{text("Authenticated officer")}</Badge>
              ) : (
                <Badge tone="warning">{text("Not an authenticated officer system")}</Badge>
              )}
              <Badge tone="neutral">{text("Backend-synced complaint records")}</Badge>
            </div>
            <h1 className="mt-2 font-heading text-2xl font-bold text-charcoal sm:text-3xl">
              {text("Municipal Officer Workbench")}
            </h1>
            <p className="mt-1 max-w-3xl text-sm text-slate-muted">
              {text("Review complaints from the backend, triage advisory analysis with human judgment, record an operational priority, and submit evidence. Complaint records persist to MongoDB and survive page refresh.")}
            </p>
          </div>
        </header>

        <div className="grid gap-3 sm:grid-cols-3">
          <Card>
            <p className="text-xs font-medium text-slate-muted">
              {text("Reports loaded from backend")}
            </p>
            <p className="mt-1 font-heading text-2xl font-bold text-charcoal">
              {complaints.length}
            </p>
          </Card>
          <Card>
            <p className="text-xs font-medium text-slate-muted">
              {text("Unassigned active reports")}
            </p>
            <p className="mt-1 font-heading text-2xl font-bold text-emerald-deep">
              {unassignedCount}
            </p>
          </Card>
          <Card>
            <p className="text-xs font-medium text-slate-muted">
              {text("Pending human analysis reviews")}
            </p>
            <p className="mt-1 font-heading text-2xl font-bold text-[var(--civic-warning-text)]">
              {pendingReviews}
            </p>
          </Card>
        </div>

        <div className="grid gap-6 xl:grid-cols-12">
          <section aria-label={text("Complaint queue")} className="space-y-4 xl:col-span-5">
            <Card>
              <CardHeader
                title={text("Filterable complaint queue")}
                description={text("Search and filter complaints from the backend.")}
                action={
                  <span className="text-xs text-slate-muted">
                    {text(`${queue.length} shown`)}
                  </span>
                }
              />
              <div className="space-y-3">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-muted"
                    aria-hidden="true"
                  />
                  <label htmlFor="officer-queue-search" className="sr-only">
                    {text("Search the officer complaint queue")}
                  </label>
                  <input
                    id="officer-queue-search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder={text("Search reference, description, or locality")}
                    className="h-10 w-full rounded-lg border border-border bg-ivory pl-9 pr-3 text-sm text-charcoal"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <label className="text-xs font-medium text-charcoal">
                    {text("State")}
                    <select
                      value={stateFilter}
                      onChange={(event) => {
                        setStateFilter(event.target.value);
                        setDistrictFilter("");
                        setMunicipalityFilter("");
                      }}
                      className="mt-1 block h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm font-normal"
                    >
                      <option value="">{text("All states")}</option>
                      {stateOptions.map((state) => (
                        <option key={state.id} value={state.id}>
                          {text(state.name)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs font-medium text-charcoal">
                    {text("District")}
                    <select
                      value={districtFilter}
                      onChange={(event) => {
                        setDistrictFilter(event.target.value);
                        setMunicipalityFilter("");
                      }}
                      className="mt-1 block h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm font-normal"
                    >
                      <option value="">{text("All districts")}</option>
                      {districtOptions.map((district) => (
                        <option key={district.id} value={district.id}>
                          {text(district.name)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs font-medium text-charcoal">
                    {text("Municipality / Urban Local Body")}
                    <select
                      value={municipalityFilter}
                      onChange={(event) => setMunicipalityFilter(event.target.value)}
                      className="mt-1 block h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm font-normal"
                    >
                      <option value="">{text("All municipalities")}</option>
                      {municipalityOptions.map((municipality) => (
                        <option key={municipality.id} value={municipality.id}>
                          {text(municipality.name)}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="text-xs font-medium text-charcoal">
                    {text("Category")}
                    <select
                      value={categoryFilter}
                      onChange={(event) => setCategoryFilter(event.target.value)}
                      className="mt-1 block h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm font-normal"
                    >
                      <option value="">{text("All categories")}</option>
                      {CIVIC_SERVICE_CATEGORIES.map((category) => (
                        <option key={category.id} value={category.id}>
                          {text(category.name)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs font-medium text-charcoal">
                    {text("Status")}
                    <select
                      value={statusFilter}
                      onChange={(event) =>
                        setStatusFilter(event.target.value as "All" | ComplaintStatus)
                      }
                      className="mt-1 block h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm font-normal"
                    >
                      <option value="All">{text("All statuses")}</option>
                      {STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {text(status)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs font-medium text-charcoal">
                    {text("Historical ward identifier")}
                    <select
                      value={wardFilter}
                      onChange={(event) => setWardFilter(event.target.value)}
                      className="mt-1 block h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm font-normal"
                    >
                      <option value="">{text("All wards / unassigned")}</option>
                      {wardOptions.map((ward) => (
                        <option key={ward} value={ward}>
                          {text(`Ward ${ward}`)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs font-medium text-charcoal">
                    {text("Historical locality")}
                    <select
                      value={localityFilter}
                      onChange={(event) => setLocalityFilter(event.target.value)}
                      className="mt-1 block h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm font-normal"
                    >
                      <option value="">{text("All localities")}</option>
                      {localityOptions.map((id) => (
                          <option key={id} value={id}>
                            {id}
                          </option>
                        ))}
                    </select>
                  </label>
                </div>
                <Button variant="ghost" size="sm" onClick={resetFilters}>
                  {text("Clear filters")}
                </Button>
              </div>
            </Card>

            {isLoading && complaints.length === 0 ? (
              <LoadingState label={text("Loading the complaint queue…")} />
            ) : storageWarning && complaints.length === 0 ? (
              <ErrorState
                title={text("The complaint queue could not be loaded")}
                description={text(storageWarning)}
              />
            ) : queue.length === 0 ? (
              <EmptyState
                title={text(complaints.length === 0 ? "No complaints" : "No matching reports")}
                description={
                  complaints.length === 0
                    ? text("Complaints will appear here after citizens submit them to the CivicProof backend.")
                    : text("Adjust or clear the filters to see matching complaints.")
                }
                action={
                  complaints.length > 0 ? (
                    <Button variant="outline" onClick={resetFilters}>
                      {text("Clear filters")}
                    </Button>
                  ) : null
                }
              />
            ) : (
              <ul className="space-y-3">
                {queue.map((complaint) => {
                  const category = getCategoryById(complaint.categoryId);
                  const isSelected = complaint.id === selectedComplaint?.id;
                  return (
                    <li key={complaint.id}>
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedId(complaint.id)}
                        className={`w-full rounded-xl border p-4 text-left transition-colors ${
                          isSelected
                            ? "border-emerald-deep bg-emerald-soft/70"
                            : "border-border bg-surface hover:border-emerald-deep/40"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-forest">
                            {complaint.referenceNumber}
                          </span>
                          <StatusBadge status={complaint.status} />
                        </div>
                        <p className="mt-2 font-heading text-sm font-semibold text-charcoal">
                          {complaint.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-muted">
                          {text(category?.name ?? complaint.categoryId)} ·{" "}
                          {text(complaint.location.localityDisplayLabel)}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <OfficerPriorityBadge
                            priority={complaint.officerPriority}
                          />
                          {!isJurisdictionVerified(complaint.location.jurisdictionStatus) ? (
                            <Badge tone="warning">{text("Verify jurisdiction")}</Badge>
                          ) : null}
                        </div>
                        <p className="mt-2 text-[11px] text-slate-muted">
                          {text("Updated")} {formatShortDate(complaint.updatedAt, language)}
                        </p>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            {jurisdictionCount > 0 ? (
              <div className="flex items-start gap-2 rounded-lg border border-[var(--civic-warning-border)] bg-[var(--civic-warning-bg)] p-3 text-xs text-[var(--civic-warning-text)]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p>
                  {text(`${jurisdictionCount} report${jurisdictionCount === 1 ? "" : "s"} need jurisdiction verification before they can be assigned.`)}
                </p>
              </div>
            ) : null}
          </section>

          <section
            aria-label={text("Selected complaint details")}
            className="min-w-0 space-y-5 xl:col-span-7"
          >
            {selectedComplaint ? (
              <OfficerComplaintPanel
                key={selectedComplaint.id}
                complaint={selectedComplaint}
              />
            ) : (
              <EmptyState
                title={text("Select a complaint")}
                description={text("Choose a report from the queue to review its details and update the demo workflow.")}
              />
            )}
          </section>
        </div>
      </div>
    </AppShell>
  );
}
