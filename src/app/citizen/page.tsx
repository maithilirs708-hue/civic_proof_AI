"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bell,
  CheckCheck,
  ClipboardList,
  FilePlus2,
  Search,
  ShieldAlert,
  UserCircle2,
} from "lucide-react";
import { normalizeSearchQuery } from "@/data/service-categories";
import { formatDateTime } from "@/lib/formatters";
import { isJurisdictionVerified } from "@/lib/jurisdiction";
import { useDemoStore } from "@/services/demoStore";
import type { ComplaintStatus } from "@/types";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/States";
import { ComplaintCard } from "@/components/complaints/ComplaintCard";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

const STATUS_FILTERS: ReadonlyArray<"All" | ComplaintStatus> = [
  "All",
  "Submitted",
  "Under Review",
  "Assigned",
  "In Progress",
  "Resolved",
  "Reopened",
];

export default function CitizenDashboardPage() {
  const { language, text } = useInterfaceLanguage();
  const {
    complaints,
    aiAnalyses,
    resolutions,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    isLoading,
    storageWarning,
  } = useDemoStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | ComplaintStatus>(
    "All"
  );

  const summary = useMemo(() => {
    const activeStatuses: ComplaintStatus[] = [
      "Submitted",
      "Under Review",
      "Assigned",
      "In Progress",
      "Reopened",
    ];
    const pendingVerificationIds = new Set(
      resolutions
        .filter(
          (resolution) =>
            resolution.verificationStatus === "Awaiting Citizen Verification" ||
            resolution.verificationStatus ===
              "Discrepancy Flagged for Human Review"
        )
        .map((resolution) => resolution.complaintId)
    );
    return {
      total: complaints.length,
      active: complaints.filter((c) => activeStatuses.includes(c.status)).length,
      awaitingVerification: complaints.filter(
        (c) => c.status === "Resolved" && pendingVerificationIds.has(c.id)
      ).length,
      jurisdictionCheck: complaints.filter(
        (c) => !isJurisdictionVerified(c.location.jurisdictionStatus)
      ).length,
    };
  }, [complaints, resolutions]);

  const pendingVerificationComplaints = useMemo(
    () => {
      const pendingVerificationIds = new Set(
        resolutions
          .filter(
            (resolution) =>
              resolution.verificationStatus ===
                "Awaiting Citizen Verification" ||
              resolution.verificationStatus ===
                "Discrepancy Flagged for Human Review"
          )
          .map((resolution) => resolution.complaintId)
      );
      return complaints.filter(
        (complaint) =>
          complaint.status === "Resolved" &&
          pendingVerificationIds.has(complaint.id)
      );
    },
    [complaints, resolutions]
  );

  const analysisByComplaintId = useMemo(
    () => new Map(aiAnalyses.map((analysis) => [analysis.complaintId, analysis])),
    [aiAnalyses]
  );

  const recentActivity = useMemo(
    () =>
      complaints
        .flatMap((complaint) =>
          complaint.timeline.map((event) => ({ complaint, event }))
        )
        .sort(
          (left, right) =>
            new Date(right.event.timestamp).getTime() -
            new Date(left.event.timestamp).getTime()
        )
        .slice(0, 5),
    [complaints]
  );

  const filteredComplaints = useMemo(() => {
    const normalizedQuery = normalizeSearchQuery(searchQuery);
    return complaints.filter((complaint) => {
      if (statusFilter !== "All" && complaint.status !== statusFilter) {
        return false;
      }
      if (!normalizedQuery) return true;
      const haystack = normalizeSearchQuery(
        `${complaint.referenceNumber} ${complaint.title} ${complaint.location.localityDisplayLabel} ${complaint.location.landmarkOrAddress}`
      );
      return haystack.includes(normalizedQuery);
    });
  }, [complaints, searchQuery, statusFilter]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <AppShell showSidebar>
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="lime">{text("Citizen Portal")}</Badge>
              {complaints.some((c) => c.isSyntheticDemo) ? (
                <Badge tone="neutral">{text("Includes synthetic demo records")}</Badge>
              ) : null}
            </div>
            <h1 className="mt-2 font-heading text-2xl font-bold text-charcoal sm:text-3xl">
              {text("My complaints")}
            </h1>
            <p className="mt-1 text-sm text-slate-muted">
              {text("Track submitted issues, review officer updates, and follow resolution evidence.")}
            </p>
          </div>

          <Link
            href="/citizen/report"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-forest px-4 text-sm font-semibold text-ivory transition-colors hover:bg-forest-hover"
          >
            <FilePlus2 className="h-4 w-4" aria-hidden="true" />
            <span>{text("Report a problem")}</span>
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card>
            <p className="text-xs font-medium text-slate-muted">
              {text("Total demo reports")}
            </p>
            <p className="mt-1 font-heading text-2xl font-bold text-charcoal">
              {summary.total}
            </p>
            <p className="mt-1 text-[11px] text-slate-muted">
              {text("Loaded from CivicProof backend")}
            </p>
          </Card>

          <Card>
            <p className="text-xs font-medium text-slate-muted">
              {text("Active / In progress")}
            </p>
            <p className="mt-1 font-heading text-2xl font-bold text-emerald-deep">
              {summary.active}
            </p>
            <p className="mt-1 text-[11px] text-slate-muted">
              {text("Submitted through In Progress")}
            </p>
          </Card>

          <Card>
            <p className="text-xs font-medium text-slate-muted">
              {text("Awaiting your verification")}
            </p>
            <p className="mt-1 font-heading text-2xl font-bold text-forest">
              {summary.awaitingVerification}
            </p>
            <p className="mt-1 text-[11px] text-slate-muted">
              {text("Evidence awaiting confirmation or human review")}
            </p>
          </Card>

          <Card>
            <p className="text-xs font-medium text-slate-muted">
              {text("Jurisdiction verification")}
            </p>
            <p className="mt-1 font-heading text-2xl font-bold text-[var(--civic-warning-text)]">
              {summary.jurisdictionCheck}
            </p>
            <p className="mt-1 text-[11px] text-slate-muted">
              {text("Outside verified TMC reference")}
            </p>
          </Card>
        </div>

        {pendingVerificationComplaints.length > 0 ? (
          <div className="rounded-xl border border-emerald-deep/25 bg-emerald-soft p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <CheckCheck
                  className="mt-0.5 h-5 w-5 shrink-0 text-forest"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="font-heading text-sm font-semibold text-forest">
                    {text(`Pending actions: ${pendingVerificationComplaints.length} ${pendingVerificationComplaints.length > 1 ? "complaints" : "complaint"} awaiting resolution review`)}
                  </h2>
                  <p className="text-xs text-charcoal">
                    {text("Inspect submitted resolution evidence and respond for")}{" "}
                    {pendingVerificationComplaints
                      .map((c) => c.referenceNumber)
                      .join(", ")}
                    .
                  </p>
                </div>
              </div>
              <Link
                href={`/complaints/${pendingVerificationComplaints[0].id}`}
                className="inline-flex h-9 items-center rounded-lg bg-forest px-3.5 text-xs font-semibold text-ivory transition-colors hover:bg-forest-hover"
              >
                {text("Review latest resolution")}
              </Link>
            </div>
          </div>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <Card>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-muted"
                    aria-hidden="true"
                  />
                  <label htmlFor="citizen-complaint-search" className="sr-only">
                    {text("Search complaints")}
                  </label>
                  <input
                    id="citizen-complaint-search"
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder={text("Search by reference ID, title, or locality...")}
                    className="h-11 w-full rounded-lg border border-border bg-ivory pl-9 pr-3 text-sm text-charcoal placeholder:text-slate-muted"
                  />
                </div>

                <div>
                  <label htmlFor="citizen-status-filter" className="sr-only">
                    {text("Filter by status")}
                  </label>
                  <select
                    id="citizen-status-filter"
                    value={statusFilter}
                    onChange={(event) =>
                      setStatusFilter(
                        event.target.value as "All" | ComplaintStatus
                      )
                    }
                    className="h-11 w-full rounded-lg border border-border bg-ivory px-3 text-sm text-charcoal sm:w-44"
                  >
                    {STATUS_FILTERS.map((status) => (
                      <option key={status} value={status}>
                        {status === "All" ? text("All statuses") : text(status)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </Card>

            {isLoading && complaints.length === 0 ? (
              <LoadingState label={text("Loading your complaints…")} />
            ) : storageWarning && complaints.length === 0 ? (
              <ErrorState
                title={text("Your complaints could not be loaded")}
                description={text(storageWarning)}
              />
            ) : filteredComplaints.length === 0 ? (
              <EmptyState
                title={text("No matching complaints")}
                description={
                  complaints.length === 0
                    ? text("You have not submitted any complaints in this demo session yet.")
                    : text("No complaints match your current search or status filter.")
                }
                action={
                  complaints.length === 0 ? (
                    <Link
                      href="/citizen/report"
                      className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-forest px-4 text-sm font-medium text-ivory"
                    >
                      <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                      <span>{text("Report a problem")}</span>
                    </Link>
                  ) : (
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSearchQuery("");
                        setStatusFilter("All");
                      }}
                    >
                      {text("Clear filters")}
                    </Button>
                  )
                }
              />
            ) : (
              <div className="space-y-4">
                {filteredComplaints.map((complaint) => (
                  <ComplaintCard
                    key={complaint.id}
                    complaint={complaint}
                    analysis={analysisByComplaintId.get(complaint.id)}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4 lg:col-span-4">
            <Card>
              <CardHeader
                title={text("Citizen Profile (Demo)")}
                description={text("Preview session — not real authentication.")}
              />
              <div className="flex items-center gap-3 rounded-lg border border-border-subtle bg-ivory p-3">
                <UserCircle2
                  className="h-9 w-9 shrink-0 text-forest"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="font-heading text-sm font-semibold text-charcoal">
                    {text("Demo Citizen")}
                  </p>
                  <p className="truncate text-xs text-slate-muted">
                    {text("Karnataka, India")}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-muted">
                {text("Synthetic submissions are stored by the CivicProof backend and remain available after a page refresh.")}
              </p>
            </Card>

            <Card>
              <CardHeader
                title={text(`Notifications (${unreadCount} unread)`)}
                action={
                  unreadCount > 0 ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={markAllNotificationsRead}
                    >
                      {text("Mark all read")}
                    </Button>
                  ) : null
                }
              />
              {notifications.length === 0 ? (
                <div className="flex items-center gap-2 text-xs text-slate-muted">
                  <Bell className="h-4 w-4" aria-hidden="true" />
                  <span>{text("No demo notifications yet.")}</span>
                </div>
              ) : (
                <ul className="space-y-2.5">
                  {notifications.map((item) => (
                    <li
                      key={item.id}
                      className={`rounded-lg border p-3 text-xs ${
                        item.read
                          ? "border-border-subtle bg-ivory text-slate-muted"
                          : "border-emerald-deep/25 bg-emerald-soft/60 text-charcoal"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/complaints/${item.complaintId}`}
                          onClick={() => markNotificationRead(item.id)}
                          className="font-heading font-semibold text-forest hover:underline"
                        >
                          {text(item.title)}
                        </Link>
                        {!item.read ? (
                          <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-deep" />
                        ) : null}
                      </div>
                      <p className="mt-1 leading-relaxed">{text(item.message)}</p>
                      <p className="mt-1.5 text-[11px] text-slate-muted">
                        {formatDateTime(item.createdAt, language)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card>
              <CardHeader
                title={text("Recent activity")}
                description={text("Latest status events across your demo complaints.")}
              />
              {recentActivity.length === 0 ? (
                <p className="text-xs text-slate-muted">
                  {text("Activity will appear after a complaint is submitted.")}
                </p>
              ) : (
                <ul className="space-y-3">
                  {recentActivity.map(({ complaint, event }) => (
                    <li
                      key={`${complaint.id}-${event.id}`}
                      className="border-l-2 border-emerald-deep/30 pl-3"
                    >
                      <Link
                        href={`/complaints/${complaint.id}`}
                        className="text-xs font-semibold text-forest hover:underline"
                      >
                        {complaint.referenceNumber}
                      </Link>
                      <p className="mt-0.5 text-xs text-charcoal">
                        {text(event.summary)}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-muted">
                        {formatDateTime(event.timestamp, language)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card>
              <div className="flex items-start gap-2.5 text-xs text-slate-muted">
                <ShieldAlert
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--civic-warning-text)]"
                  aria-hidden="true"
                />
                <p className="leading-relaxed">
                  {text("Use the")}{" "}
                  <span className="font-medium text-charcoal">
                    {text("Refresh backend data")}
                  </span>{" "}
                  {text("button in the top banner to reload complaints stored by the CivicProof backend.")}
                </p>
              </div>
              <div className="mt-3 border-t border-border-subtle pt-3">
                <Link
                  href="/local-context"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-forest hover:underline"
                >
                  <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{text("View municipal registry")}</span>
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
