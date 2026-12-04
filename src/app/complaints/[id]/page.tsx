"use client";

import React from "react";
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
import { Card, CardHeader } from "@/components/ui/Card";
import { ErrorState } from "@/components/ui/States";
import { AIAnalysisStatusBadge } from "@/components/complaints/AIAnalysisStatusBadge";
import { StatusBadge } from "@/components/complaints/StatusBadge";
import { PriorityIndicator } from "@/components/complaints/PriorityIndicator";
import { Timeline } from "@/components/complaints/Timeline";
import { LocationPickerMap } from "@/components/maps/LocationPickerMap";

export default function ComplaintTrackingPage() {
  const params = useParams<{ id: string }>();
  const { complaints, aiAnalyses, resolutions } = useDemoStore();

  const complaint = complaints.find((item) => item.id === params.id);

  if (!complaint) {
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
  const resolution = resolutions.find((r) => r.complaintId === complaint.id);
  const needsJurisdictionCheck =
    complaint.location.jurisdictionStatus !==
    "Moodabidri TMC (Historical Ward Reference)";
  const officerRemarks = [
    ...(aiAnalysis?.officerReviewNote
      ? [
          {
            id: `analysis-${aiAnalysis.id}`,
            timestamp: aiAnalysis.generatedAt,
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
          "Review any resolution evidence shown here. Citizen confirm/reopen actions are not enabled in this demo.",
        ]
      : complaint.status === "Assigned" ||
          complaint.status === "In Progress"
        ? ["Follow the timeline for further status updates."]
        : complaint.status === "Reopened"
          ? ["Review the timeline for the latest officer update and any requested details."]
          : ["Check this tracking page for status and timeline updates."]),
  ];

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
                        Details that could help
                      </h3>
                      {aiAnalysis.uncertainOrMissingInfo.length > 0 ? (
                        <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-muted">
                          {aiAnalysis.uncertainOrMissingInfo.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-1 text-slate-muted">
                          No additional information gaps were identified by the demo rules.
                        </p>
                      )}
                    </div>

                    <div className="space-y-1 border-t border-border-subtle pt-3 text-slate-muted">
                      <p>{aiAnalysis.evidenceSummary}</p>
                      <p>No confidence score is generated for this simulation.</p>
                      <p>
                        Human review: {aiAnalysis.humanReviewStatus}
                        {aiAnalysis.officerReviewNote
                          ? ` — ${aiAnalysis.officerReviewNote}`
                          : ""}
                      </p>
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
              <CardHeader title="Resolution Evidence" />
              {resolution ? (
                <div className="space-y-2 text-xs">
                  <Badge tone="emerald">{resolution.verificationStatus}</Badge>
                  <p className="text-charcoal">{resolution.officerSummary}</p>
                  <p className="text-slate-muted">
                    Submitted: {formatDateTime(resolution.submittedAt)}
                  </p>
                  <p className="text-slate-muted">
                    Interactive before-and-after comparison and confirm/reopen
                    actions arrive in Phase 7.
                  </p>
                </div>
              ) : (
                <p className="text-xs leading-relaxed text-slate-muted">
                  No officer resolution evidence submitted yet.
                </p>
              )}
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
