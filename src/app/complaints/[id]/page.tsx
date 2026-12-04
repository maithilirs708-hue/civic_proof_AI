"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Camera,
  Clock,
  MapPin,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import {
  JURISDICTION_VERIFICATION_WARNING,
  getCategoryById,
} from "@/data/moodabidri";
import { formatDateTime, formatSlaTarget } from "@/lib/formatters";
import { useDemoStore } from "@/services/demoStore";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { ErrorState, LoadingState } from "@/components/ui/States";
import { AIAnalysisStatusBadge } from "@/components/complaints/AIAnalysisStatusBadge";
import { StatusBadge } from "@/components/complaints/StatusBadge";
import { PriorityIndicator } from "@/components/complaints/PriorityIndicator";
import { Timeline } from "@/components/complaints/Timeline";
import { LocationPickerMap } from "@/components/maps/LocationPickerMap";
import {
  ImageUpload,
  type UploadedPhotoItem,
} from "@/components/complaints/ImageUpload";
import { uploadImage } from "@/services/apiUpload";

export default function ComplaintTrackingPage() {
  const params = useParams<{ id: string }>();
  const {
    complaints,
    aiAnalyses,
    resolutions,
    verifyResolution,
    isLoading,
    storageWarning,
  } = useDemoStore();
  const [verificationFeedback, setVerificationFeedback] = useState("");
  const [disputePhotos, setDisputePhotos] = useState<
    readonly UploadedPhotoItem[]
  >([]);
  const [verificationMessage, setVerificationMessage] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);

  const complaint = complaints.find((item) => item.id === params.id);

  if (!complaint) {
    if (isLoading) {
      return (
        <AppShell showSidebar>
          <LoadingState label="Loading complaint tracking details…" />
        </AppShell>
      );
    }
    if (storageWarning) {
      return (
        <AppShell showSidebar>
          <ErrorState
            title="Complaint tracking could not be loaded"
            description={storageWarning}
          />
        </AppShell>
      );
    }
    return (
      <AppShell showSidebar>
        <div className="space-y-4">
          <ErrorState
            title="Complaint record not found"
            description="This complaint ID is not present in the current demonstration store. It may have been cleared by resetting demo data."
            action={
              <Link
                href="/citizen"
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-forest px-4 text-sm font-medium text-ivory"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Return to My complaints</span>
              </Link>
            }
          />
        </div>
      </AppShell>
    );
  }

  const category = getCategoryById(complaint.categoryId);
  const aiAnalysis = aiAnalyses.find((a) => a.complaintId === complaint.id);
  const complaintResolutions = resolutions
    .filter((item) => item.complaintId === complaint.id)
    .sort(
      (left, right) =>
        new Date(right.submittedAt).getTime() -
        new Date(left.submittedAt).getTime()
    );
  const resolution = complaintResolutions[0] ?? null;
  const needsJurisdictionCheck =
    complaint.location.jurisdictionStatus !==
    "Moodabidri TMC (Historical Ward Reference)";
  const officerRemarks = [
    ...(aiAnalysis?.officerReviewNote
      ? [
          {
            id: `analysis-${aiAnalysis.id}`,
            timestamp: aiAnalysis.officerReviewedAt ?? aiAnalysis.generatedAt,
            summary: aiAnalysis.officerReviewNote,
          },
        ]
      : []),
    ...complaint.timeline
      .filter((event) => event.actorRole === "Municipal Officer")
      .map((event) => ({
        id: event.id,
        timestamp: event.timestamp,
        summary: event.summary,
      })),
  ].sort(
    (left, right) =>
      new Date(right.timestamp).getTime() -
      new Date(left.timestamp).getTime()
  );
  const nextSteps = [
    `Keep synthetic demo reference ${complaint.referenceNumber} for tracking.`,
    ...(needsJurisdictionCheck
      ? [
          "Verify the location's jurisdiction before assuming it is within Moodabidri TMC; the wider Local Planning Area is distinct.",
        ]
      : []),
    ...(aiAnalysis?.analysisStatus === "Failed"
      ? ["The complaint remains saved; review the details manually because no analysis suggestion is available."]
      : []),
    ...(aiAnalysis?.uncertainOrMissingInfo.length
      ? ["Consider adding any listed clarifying details to help municipal review."]
      : []),
    ...(complaint.status === "Resolved"
      ? [
          resolution &&
          (resolution.verificationStatus === "Awaiting Citizen Verification" ||
            resolution.verificationStatus ===
              "Discrepancy Flagged for Human Review")
            ? "Review the latest resolution evidence below. You can confirm it or request reopening with a short explanation."
            : "Review the latest status and timeline for this complaint.",
        ]
      : complaint.status === "Assigned" ||
          complaint.status === "In Progress"
        ? ["Follow the timeline for further status updates."]
        : complaint.status === "Reopened"
          ? ["Review the timeline for the latest officer update and any requested details."]
          : ["Check this tracking page for status and timeline updates."]),
  ];

  const respondToResolution = async (action: "confirm" | "reopen") => {
    if (!resolution) return;
    setVerificationMessage("");
    setIsVerifying(true);
    try {
      let supportingPhotoUrl: string | undefined;
      if (action === "reopen" && disputePhotos.length > 0) {
        const photo = disputePhotos[0];
        const photoBlob = await (await fetch(photo.dataUrl)).blob();
        supportingPhotoUrl = await uploadImage(
          new File([photoBlob], photo.name, {
            type: photoBlob.type || "image/jpeg",
          })
        );
      }
      await verifyResolution({
        complaintId: complaint.id,
        resolutionId: resolution.id,
        action,
        feedback: action === "reopen" ? verificationFeedback : undefined,
        supportingPhotoUrl,
      });
      setVerificationFeedback("");
      setDisputePhotos([]);
      setVerificationMessage(
        action === "confirm"
          ? "Resolution confirmation saved to the CivicProof backend."
          : "Complaint reopened in the CivicProof backend."
      );
    } catch (error) {
      setVerificationMessage(
        error instanceof Error
          ? error.message
          : "Your response could not be recorded."
      );
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <AppShell showSidebar>
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-heading text-sm font-bold text-forest">
                {complaint.referenceNumber}
              </span>
              <Badge tone="neutral">{complaint.verificationLabel}</Badge>
              <StatusBadge status={complaint.status} />
            </div>
            <h1 className="mt-2 font-heading text-2xl font-bold text-charcoal sm:text-3xl">
              {complaint.title}
            </h1>
          </div>

          <Link
            href="/citizen"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 text-xs font-medium text-charcoal hover:bg-surface-muted"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to My complaints</span>
          </Link>
        </div>

        {needsJurisdictionCheck ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-[var(--civic-warning-border)] bg-[var(--civic-warning-bg)] p-4 text-xs text-[var(--civic-warning-text)]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">{JURISDICTION_VERIFICATION_WARNING}</p>
              {complaint.location.jurisdictionMessage !==
              JURISDICTION_VERIFICATION_WARNING ? (
                <p className="mt-0.5 text-charcoal">
                  {complaint.location.jurisdictionMessage}
                </p>
              ) : null}
            </div>
          </div>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <Card>
              <CardHeader title="Complaint Summary" />
              <p className="text-sm leading-relaxed text-charcoal">
                {complaint.description}
              </p>

              <dl className="mt-5 grid gap-4 border-t border-border-subtle pt-4 text-xs sm:grid-cols-2">
                <div>
                  <dt className="font-medium text-slate-muted">
                    Service Category
                  </dt>
                  <dd className="mt-0.5 font-semibold text-charcoal">
                    {category?.name ?? complaint.categoryId}
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-muted">
                    Officer-assessed category
                  </dt>
                  <dd className="mt-0.5 font-semibold text-charcoal">
                    {complaint.officerCategoryId
                      ? getCategoryById(complaint.officerCategoryId)?.name ??
                        "Not available"
                      : "Not separately assessed"}
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-muted">
                    Assigned Functional Service Group
                  </dt>
                  <dd className="mt-0.5 font-semibold text-charcoal">
                    {complaint.assignedServiceGroup ??
                      "Pending municipal triage assignment"}
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-muted">Priority</dt>
                  <dd className="mt-1">
                    <PriorityIndicator severity={complaint.severity} />
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-muted">
                    Officer operational priority
                  </dt>
                  <dd className="mt-0.5 font-semibold text-charcoal">
                    {complaint.officerPriority ?? "Not assigned"}
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-muted">
                    Target Window ({complaint.slaPolicyStatus})
                  </dt>
                  <dd className="mt-0.5 flex items-center gap-1.5 font-semibold text-charcoal">
                    <Clock
                      className="h-3.5 w-3.5 text-emerald-deep"
                      aria-hidden="true"
                    />
                    <span>{formatSlaTarget(complaint.slaTargetHours)}</span>
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-muted">Submitted</dt>
                  <dd className="mt-0.5 text-charcoal">
                    {formatDateTime(complaint.submittedAt)}
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-muted">Reported by</dt>
                  <dd className="mt-0.5 break-all text-charcoal">
                    {complaint.reporterLabel}
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-muted">Last Updated</dt>
                  <dd className="mt-0.5 text-charcoal">
                    {formatDateTime(complaint.updatedAt)}
                  </dd>
                </div>
              </dl>
            </Card>

            <Card>
              <CardHeader
                title="Submitted Photographs"
                description="Evidence uploaded with the original citizen complaint."
              />
              {complaint.photoUrls.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {complaint.photoUrls.map((url, index) => (
                    <div
                      key={`${complaint.id}-photo-${index}`}
                      className="overflow-hidden rounded-xl border border-border bg-ivory"
                    >
                      <div className="relative h-52 w-full bg-surface-muted">
                        <Image
                          src={url}
                          alt={
                            complaint.photoAlts[index] ??
                            `Submitted evidence photo ${index + 1}`
                          }
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-2 rounded-lg border border-dashed border-border bg-ivory p-4 text-xs text-slate-muted">
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  <span>No photographs attached to this demonstration record.</span>
                </div>
              )}
            </Card>

            <Card>
              <CardHeader
                title="Status History &amp; Timeline"
                description="Chronological record of actions across Citizen and Municipal Officer steps."
              />
              <Timeline events={complaint.timeline} />
            </Card>
          </div>

          <div className="space-y-6 lg:col-span-4">
            <Card>
              <CardHeader title="Location Details" />
              <div className="space-y-3 text-xs">
                <div className="flex items-start gap-2">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-deep"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-charcoal">
                      {complaint.location.localityDisplayLabel}
                    </p>
                    {complaint.location.landmarkOrAddress &&
                    complaint.location.landmarkOrAddress !==
                      complaint.location.localityDisplayLabel ? (
                      <p className="mt-0.5 text-slate-muted">
                        {complaint.location.landmarkOrAddress}
                      </p>
                    ) : null}
                    <p className="mt-1 text-slate-muted">
                      Jurisdiction: {complaint.location.jurisdictionStatus}
                    </p>
                  </div>
                </div>

                {complaint.location.coordinates ? (
                  <div className="space-y-2 pt-1">
                    <LocationPickerMap
                      coordinates={complaint.location.coordinates}
                      interactive={false}
                      heightClass="h-48"
                    />
                    <p className="font-mono text-[11px] text-slate-muted">
                      Coordinates: {complaint.location.coordinates.lat},{" "}
                      {complaint.location.coordinates.lng}
                    </p>
                  </div>
                ) : (
                  <p className="rounded-lg border border-border-subtle bg-ivory p-3 text-slate-muted">
                    No map coordinates were pinned for this complaint.
                  </p>
                )}
              </div>
            </Card>

            <Card>
              <CardHeader
                title="AI-assisted complaint analysis"
                description="Advisory simulation; it is not an official decision."
                action={
                  <Sparkles
                    className="h-4 w-4 text-emerald-deep"
                    aria-hidden="true"
                  />
                }
              />
              <div className="space-y-4 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="neutral">AI-analysis simulation</Badge>
                  <AIAnalysisStatusBadge
                    status={aiAnalysis?.analysisStatus ?? "Pending"}
                  />
                </div>
                <p className="leading-relaxed text-slate-muted">
                  {aiAnalysis?.disclaimer ??
                    "A deterministic demo analysis is pending. No live AI model or API is called."}
                </p>

                {aiAnalysis ? (
                  <>
                    <dl className="grid gap-3 rounded-lg border border-border-subtle bg-ivory p-3 sm:grid-cols-2">
                      <div>
                        <dt className="font-medium text-slate-muted">
                          Suggested category
                        </dt>
                        <dd className="mt-1 font-semibold text-charcoal">
                          {aiAnalysis.suggestedCategoryId
                            ? getCategoryById(aiAnalysis.suggestedCategoryId)
                                ?.name ?? "Not available"
                            : "Not available"}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-medium text-slate-muted">
                          Suggested severity
                        </dt>
                        <dd className="mt-1 font-semibold text-charcoal">
                          {aiAnalysis.suggestedSeverity ?? "Not available"}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-medium text-slate-muted">
                          Category heuristic score
                        </dt>
                        <dd className="mt-1 font-semibold text-charcoal">
                          {aiAnalysis.categoryConfidenceScore === null
                            ? "Unavailable"
                            : `${Math.round(aiAnalysis.categoryConfidenceScore * 100)}%`}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-medium text-slate-muted">
                          Severity heuristic score
                        </dt>
                        <dd className="mt-1 font-semibold text-charcoal">
                          {aiAnalysis.severityConfidenceScore === null
                            ? "Unavailable"
                            : `${Math.round(aiAnalysis.severityConfidenceScore * 100)}%`}
                        </dd>
                      </div>
                      {aiAnalysis.alternativeCategoryId ? (
                        <div className="sm:col-span-2">
                          <dt className="font-medium text-slate-muted">
                            Alternative category to verify
                          </dt>
                          <dd className="mt-1 font-semibold text-charcoal">
                            {getCategoryById(aiAnalysis.alternativeCategoryId)
                              ?.name ?? "Not available"}
                          </dd>
                        </div>
                      ) : null}
                      <div className="sm:col-span-2">
                        <dt className="font-medium text-slate-muted">
                          Suggested functional service group
                        </dt>
                        <dd className="mt-1 font-semibold text-charcoal">
                          {aiAnalysis.suggestedServiceGroup ?? "Not available"}
                        </dd>
                      </div>
                    </dl>

                    <div className="space-y-1.5">
                      <h3 className="font-semibold text-charcoal">
                        Why these suggestions?
                      </h3>
                      <p className="leading-relaxed text-slate-muted">
                        {aiAnalysis.categoryExplanation}
                      </p>
                      <p className="leading-relaxed text-slate-muted">
                        {aiAnalysis.priorityExplanation}
                      </p>
                      <p className="leading-relaxed text-slate-muted">
                        Scores are uncalibrated rule indicators, not probabilities
                        or verified facts.
                      </p>
                    </div>

                    <div>
                      <h3 className="font-semibold text-charcoal">
                        Key information captured
                      </h3>
                      {aiAnalysis.extractedInfo.length > 0 ? (
                        <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-muted">
                          {aiAnalysis.extractedInfo.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-1 text-slate-muted">
                          No analysis details are available.
                        </p>
                      )}
                    </div>

                    <div>
                      <h3 className="font-semibold text-charcoal">
                        Clarifying details that could help
                      </h3>
                      {aiAnalysis.missingInformation.length > 0 ? (
                        <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-muted">
                          {aiAnalysis.missingInformation.map((item) => (
                            <li key={item.field}>
                              {item.question} {item.reason}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-1 text-slate-muted">
                          No additional information gaps were identified by the demo rules.
                        </p>
                      )}
                    </div>

                    <div>
                      <h3 className="font-semibold text-charcoal">
                        Urgency indicators checked
                      </h3>
                      <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-muted">
                        {aiAnalysis.severityDimensions.map((dimension) => (
                          <li key={dimension.id}>
                            {dimension.label}: {dimension.status}
                            {dimension.evidence.length
                              ? ` (${dimension.evidence.map((item) => item.matchedText).join(", ")})`
                              : ""}
                          </li>
                        ))}
                      </ul>
                      {aiAnalysis.affectedPeopleMentioned ? (
                        <p className="mt-1 text-slate-muted">
                          People affected mentioned in the report:{" "}
                          {aiAnalysis.affectedPeopleMentioned}; this was not
                          independently verified.
                        </p>
                      ) : null}
                    </div>

                    {aiAnalysis.relatedComplaints.length > 0 ? (
                      <div>
                        <h3 className="font-semibold text-charcoal">
                          Possible related complaints
                        </h3>
                        <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-muted">
                          {aiAnalysis.relatedComplaints.map((match) => (
                            <li key={match.referenceNumber}>
                              {match.referenceNumber} (
                              {Math.round(match.similarityScore * 100)}%
                              heuristic similarity): {match.reason}
                            </li>
                          ))}
                        </ul>
                        <p className="mt-1 text-slate-muted">
                          Similarity is not proof of a duplicate; reports are
                          never merged automatically.
                        </p>
                      </div>
                    ) : null}

                    {aiAnalysis.explainability ? (
                      <div className="space-y-2">
                        <div>
                          <h3 className="font-semibold text-charcoal">
                            Uncertainties
                          </h3>
                          <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-muted">
                            {aiAnalysis.explainability.uncertain.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h3 className="font-semibold text-charcoal">
                            What an officer should verify
                          </h3>
                          <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-muted">
                            {aiAnalysis.explainability.officerVerification.map(
                              (item) => <li key={item}>{item}</li>
                            )}
                          </ul>
                        </div>
                      </div>
                    ) : null}

                    <div className="space-y-1 border-t border-border-subtle pt-3 text-slate-muted">
                      <p>{aiAnalysis.evidenceSummary}</p>
                      <p>
                        Rule-based demo only. Scores are heuristic and
                        uncalibrated; no trained model or provider was used.
                      </p>
                      <p>
                        Human review: {aiAnalysis.humanReviewStatus}
                        {aiAnalysis.officerReviewNote
                          ? ` — ${aiAnalysis.officerReviewNote}`
                          : ""}
                      </p>
                      {aiAnalysis.officerCategoryOverrideId ? (
                        <p>
                          Officer-assessed category:{" "}
                          {getCategoryById(aiAnalysis.officerCategoryOverrideId)
                            ?.name ?? "Not available"}
                        </p>
                      ) : null}
                      {aiAnalysis.officerSeverityOverride ? (
                        <p>
                          Officer-assessed severity:{" "}
                          {aiAnalysis.officerSeverityOverride}. The original
                          suggestion remains unchanged.
                        </p>
                      ) : null}
                      <p>Analysis recorded: {formatDateTime(aiAnalysis.generatedAt)}</p>
                    </div>
                  </>
                ) : (
                  <p className="leading-relaxed text-slate-muted">
                    Analysis is pending. Your complaint remains available for
                    tracking while it is pending.
                  </p>
                )}
              </div>
            </Card>

            <Card>
              <CardHeader
                title="Suggested next steps"
                description="General demo guidance, not official municipal instructions."
              />
              <ul className="list-disc space-y-2 pl-4 text-xs leading-relaxed text-slate-muted">
                {nextSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ul>
            </Card>

            <Card>
              <CardHeader title="Officer remarks" />
              {officerRemarks.length > 0 ? (
                <ul className="space-y-3">
                  {officerRemarks.map((remark) => (
                    <li
                      key={remark.id}
                      className="rounded-lg border border-border-subtle bg-ivory p-3 text-xs"
                    >
                      <p className="leading-relaxed text-charcoal">
                        {remark.summary}
                      </p>
                      <p className="mt-1.5 text-slate-muted">
                        {formatDateTime(remark.timestamp)}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-muted">
                  No officer remarks have been recorded for this complaint.
                </p>
              )}
            </Card>

            <Card>
              <CardHeader
                title="Resolution evidence & verification"
                description="Evidence history is retained when a complaint is reopened and resolved again."
              />
              {complaintResolutions.length === 0 ? (
                <p className="text-xs leading-relaxed text-slate-muted">
                  No officer resolution evidence has been submitted for this
                  complaint yet.
                </p>
              ) : (
                <ol className="space-y-4">
                  {complaintResolutions.map((item, index) => {
                    const canRespond =
                      index === 0 &&
                      complaint.status === "Resolved" &&
                      (item.verificationStatus ===
                        "Awaiting Citizen Verification" ||
                        item.verificationStatus ===
                          "Discrepancy Flagged for Human Review");

                    return (
                      <li
                        key={item.id}
                        className="space-y-4 rounded-lg border border-border-subtle bg-ivory p-4 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge tone="neutral">{item.id}</Badge>
                            <Badge tone="neutral">
                              Version {item.currentVersion}
                            </Badge>
                            <Badge
                              tone={
                                item.verificationStatus ===
                                "Confirmed by Citizen"
                                  ? "emerald"
                                  : item.verificationStatus ===
                                      "Discrepancy Flagged for Human Review"
                                    ? "warning"
                                    : "neutral"
                              }
                            >
                              {item.verificationStatus}
                            </Badge>
                            {index === 0 ? (
                              <Badge tone="lime">Latest submission</Badge>
                            ) : null}
                          </div>
                          <time
                            dateTime={item.submittedAt}
                            className="text-slate-muted"
                          >
                            {formatDateTime(item.submittedAt)}
                          </time>
                        </div>

                        <p className="leading-relaxed text-charcoal">
                          {item.officerSummary}
                        </p>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <h3 className="mb-1 font-semibold text-charcoal">
                              Before: citizen evidence
                            </h3>
                            {item.originalPhotos.length > 0 ||
                            complaint.photoUrls.length > 0 ? (
                              <div className="grid gap-2">
                                {(item.originalPhotos.length > 0
                                  ? item.originalPhotos
                                  : complaint.photoUrls.map((url, photoIndex) => ({
                                      url,
                                      altText:
                                        complaint.photoAlts[photoIndex] ??
                                        `Original complaint photo ${photoIndex + 1}`,
                                      recordedAt: complaint.submittedAt,
                                    })
                                  )
                                ).map((photo, photoIndex) => (
                                  <div
                                    key={`${item.id}-original-${photoIndex}`}
                                    className="space-y-1"
                                  >
                                    <div className="relative h-40 overflow-hidden rounded-lg border border-border bg-surface-muted">
                                      <Image
                                        src={photo.url}
                                        alt={photo.altText}
                                        fill
                                        unoptimized
                                        className="object-cover"
                                      />
                                    </div>
                                    <p className="text-[11px] text-slate-muted">
                                      Recorded with complaint{" "}
                                      {formatDateTime(photo.recordedAt)}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            ) : item.originalPhotoUrl ? (
                              <div className="relative h-40 overflow-hidden rounded-lg border border-border bg-surface-muted">
                                <Image
                                  src={item.originalPhotoUrl}
                                  alt={item.originalPhotoAlt}
                                  fill
                                  unoptimized
                                  className="object-cover"
                                />
                              </div>
                            ) : (
                              <p className="rounded-lg border border-dashed border-border bg-surface p-3 text-slate-muted">
                                No original photograph was supplied with this
                                synthetic complaint.
                              </p>
                            )}
                          </div>
                          <div>
                            <h3 className="mb-1 font-semibold text-charcoal">
                              After: officer resolution evidence
                            </h3>
                            {item.resolutionPhotoUrl ? (
                              <div className="relative h-40 overflow-hidden rounded-lg border border-border bg-surface-muted">
                                <Image
                                  src={item.resolutionPhotoUrl}
                                  alt={item.resolutionPhotoAlt}
                                  fill
                                  unoptimized
                                  className="object-cover"
                                />
                              </div>
                            ) : (
                              <p className="rounded-lg border border-dashed border-border bg-surface p-3 text-slate-muted">
                                No resolution image was included in this
                                synthetic seed record.
                              </p>
                            )}
                          </div>
                        </div>

                        <dl className="grid gap-2 rounded-lg border border-border-subtle bg-surface p-3 sm:grid-cols-2">
                          <div>
                            <dt className="font-medium text-slate-muted">
                              Reported location label
                            </dt>
                            <dd className="mt-1 text-charcoal">
                              {item.originalLocationLabel}
                            </dd>
                          </div>
                          <div>
                            <dt className="font-medium text-slate-muted">
                              Resolution location label
                            </dt>
                            <dd className="mt-1 text-charcoal">
                              {item.resolutionLocationLabel ??
                                "Not supplied; requires human verification"}
                            </dd>
                          </div>
                        </dl>

                        {item.resolutionCoordinates ? (
                          <div className="space-y-2">
                            <LocationPickerMap
                              coordinates={item.resolutionCoordinates}
                              interactive={false}
                              heightClass="h-40"
                            />
                            <p className="font-mono text-[11px] text-slate-muted">
                              Resolution pin: {item.resolutionCoordinates.lat},{" "}
                              {item.resolutionCoordinates.lng}
                            </p>
                          </div>
                        ) : null}

                        {item.discrepancies.length > 0 ? (
                          <div
                            role="status"
                            className="rounded-lg border border-[var(--civic-warning-border)] bg-[var(--civic-warning-bg)] p-3"
                          >
                            <p className="font-semibold text-[var(--civic-warning-text)]">
                              Human review requested
                            </p>
                            <ul className="mt-1 list-disc space-y-1 pl-4 text-charcoal">
                              {item.discrepancies.map((discrepancy) => (
                                <li key={discrepancy.id}>
                                  {discrepancy.field}: {discrepancy.summary}
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : null}

                        {item.previousVersions.length > 0 ? (
                          <section className="space-y-2 border-t border-border pt-3">
                            <h3 className="font-semibold text-charcoal">
                              Earlier resolution submissions
                            </h3>
                            {item.previousVersions.map((version) => (
                              <div
                                key={`${item.id}-version-${version.versionNumber}`}
                                className="grid gap-3 rounded-lg border border-border-subtle bg-surface p-3 sm:grid-cols-[8rem_1fr]"
                              >
                                <div className="relative h-28 overflow-hidden rounded-lg border border-border bg-surface-muted">
                                  <Image
                                    src={version.resolutionPhotoUrl}
                                    alt={version.resolutionPhotoAlt}
                                    fill
                                    unoptimized
                                    className="object-cover"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <Badge tone="neutral">
                                      Version {version.versionNumber}
                                    </Badge>
                                    <Badge tone="neutral">
                                      {version.verificationStatus}
                                    </Badge>
                                    <time
                                      dateTime={version.submittedAt}
                                      className="text-slate-muted"
                                    >
                                      {formatDateTime(version.submittedAt)}
                                    </time>
                                  </div>
                                  <p className="text-charcoal">
                                    {version.officerSummary}
                                  </p>
                                  {version.citizenFeedback ? (
                                    <p className="text-slate-muted">
                                      Citizen response: {version.citizenFeedback}
                                    </p>
                                  ) : null}
                                </div>
                              </div>
                            ))}
                          </section>
                        ) : null}

                        <section className="space-y-2 border-t border-border pt-3">
                          <h3 className="font-semibold text-charcoal">
                            Evidence action history
                          </h3>
                          {item.auditHistory.length > 0 ? (
                            <ol className="space-y-2">
                              {item.auditHistory.map((event) => (
                                <li
                                  key={event.id}
                                  className="rounded-lg border border-border-subtle bg-surface p-3"
                                >
                                  <div className="flex flex-wrap items-center gap-2">
                                    <Badge tone="neutral">
                                      Version {event.versionNumber}
                                    </Badge>
                                    <Badge tone="warning">
                                      {event.actorIdentityStatus} identity
                                    </Badge>
                                    <time
                                      dateTime={event.timestamp}
                                      className="text-slate-muted"
                                    >
                                      {formatDateTime(event.timestamp)}
                                    </time>
                                  </div>
                                  <p className="mt-1 text-charcoal">
                                    {event.summary}
                                  </p>
                                  {event.supportingPhotoUrl ? (
                                    <div className="relative mt-2 h-32 w-full max-w-xs overflow-hidden rounded-lg border border-border bg-surface-muted">
                                      <Image
                                        src={event.supportingPhotoUrl}
                                        alt="Photograph attached to the citizen dispute"
                                        fill
                                        unoptimized
                                        className="object-cover"
                                      />
                                    </div>
                                  ) : null}
                                </li>
                              ))}
                            </ol>
                          ) : (
                            <p className="text-slate-muted">
                              No resolution action history is available for this
                              legacy record.
                            </p>
                          )}
                        </section>

                        <p className="text-slate-muted">
                          Evidence checks are deterministic completeness checks.
                          They do not prove the work was completed; no image
                          contents are automatically analyzed.
                        </p>

                        {item.citizenFeedback ? (
                          <p className="rounded-lg border border-border bg-surface p-3 text-charcoal">
                            Citizen response: {item.citizenFeedback}
                          </p>
                        ) : null}

                        {canRespond ? (
                          <div className="space-y-3 border-t border-border pt-3">
                            <label
                              htmlFor="resolution-citizen-feedback"
                              className="block font-medium text-charcoal"
                            >
                              If requesting reopening, explain what remains
                              unresolved (at least 8 characters)
                            </label>
                            <textarea
                              id="resolution-citizen-feedback"
                              value={verificationFeedback}
                              onChange={(event) =>
                                setVerificationFeedback(event.target.value)
                              }
                              rows={3}
                              maxLength={500}
                              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-charcoal"
                            />
                            <ImageUpload
                              photos={disputePhotos}
                              onChange={setDisputePhotos}
                              maxImages={1}
                              title="Attach supporting photograph (optional)"
                              description="The photo is stored as supporting dispute evidence; it is not automatically analyzed."
                            />
                            <div className="flex flex-wrap gap-2">
                              <Button
                                onClick={() =>
                                  void respondToResolution("confirm")
                                }
                                disabled={isVerifying}
                              >
                                Confirm resolution
                              </Button>
                              <Button
                                variant="outline"
                                onClick={() =>
                                  void respondToResolution("reopen")
                                }
                                disabled={isVerifying}
                              >
                                Request reopening
                              </Button>
                            </div>
                          </div>
                        ) : null}
                        {verificationMessage && index === 0 ? (
                          <p role="status" className="text-xs text-charcoal">
                            {verificationMessage}
                          </p>
                        ) : null}
                      </li>
                    );
                  })}
                </ol>
              )}
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
