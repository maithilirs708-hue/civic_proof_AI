"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CIVIC_SERVICE_CATEGORIES,
  getCategoryById,
  getLocalityById,
} from "@/data/moodabidri";
import type { Complaint, ComplaintStatus, OfficerPriority } from "@/types";
import { useDemoStore } from "@/services/demoStore";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/States";
import { formatShortDate } from "@/lib/formatters";
import type { CivicPulseMapPoint } from "@/components/maps/CivicPulseMap";

const CivicPulseMap = dynamic(
  () =>
    import("@/components/maps/CivicPulseMap").then(
      (module) => module.CivicPulseMap
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-80 items-center justify-center rounded-xl border border-border bg-surface-muted text-sm text-slate-muted sm:h-96">
        Loading synthetic demo map...
      </div>
    ),
  }
);

const ACTIVE_STATUSES: readonly ComplaintStatus[] = [
  "Submitted",
  "Under Review",
  "Assigned",
  "In Progress",
  "Reopened",
];
const PRIORITIES: readonly OfficerPriority[] = [
  "Routine",
  "Standard",
  "High",
  "Urgent",
];
const CHART_COLORS = ["#133c2d", "#1e6b4d", "#8fb369", "#d9a441", "#8b2626"];

function isActive(status: ComplaintStatus): boolean {
  return ACTIVE_STATUSES.includes(status);
}

function buildActiveTrend(complaints: readonly Complaint[]) {
  const dateKeys = Array.from(
    new Set(
      complaints.flatMap((complaint) =>
        complaint.timeline.map((event) => event.timestamp.slice(0, 10))
      )
    )
  ).sort();

  return dateKeys.map((dateKey) => {
    const activeCount = complaints.filter((complaint) => {
      if (complaint.submittedAt.slice(0, 10) > dateKey) return false;
      const lastEvent = complaint.timeline
        .filter((event) => event.timestamp.slice(0, 10) <= dateKey)
        .sort(
          (left, right) =>
            new Date(right.timestamp).getTime() -
            new Date(left.timestamp).getTime()
        )[0];
      return lastEvent ? isActive(lastEvent.status) : false;
    }).length;
    return {
      date: formatShortDate(`${dateKey}T12:00:00`),
      active: activeCount,
    };
  });
}

function getLocationLabel(complaint: Complaint): string {
  return complaint.location.localityDisplayLabel || "Location pending verification";
}

export default function CivicPulsePage() {
  const { complaints, resolutions } = useDemoStore();
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | ComplaintStatus>(
    "All"
  );
  const [priorityFilter, setPriorityFilter] = useState("");
  const [wardFilter, setWardFilter] = useState("");
  const [localityFilter, setLocalityFilter] = useState("");

  const filteredComplaints = useMemo(
    () =>
      complaints.filter((complaint) => {
        if (categoryFilter && complaint.categoryId !== categoryFilter) {
          return false;
        }
        if (statusFilter !== "All" && complaint.status !== statusFilter) {
          return false;
        }
        if (
          priorityFilter &&
          (complaint.officerPriority ?? "Unassigned") !== priorityFilter
        ) {
          return false;
        }
        if (
          wardFilter &&
          String(complaint.location.wardNumber ?? "unassigned") !== wardFilter
        ) {
          return false;
        }
        if (
          localityFilter &&
          (complaint.location.localityReferenceId ?? "unassigned") !==
            localityFilter
        ) {
          return false;
        }
        return true;
      }),
    [
      categoryFilter,
      complaints,
      localityFilter,
      priorityFilter,
      statusFilter,
      wardFilter,
    ]
  );

  const metrics = useMemo(() => {
    const unresolved = filteredComplaints.filter((item) =>
      isActive(item.status)
    ).length;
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
    const awaitingCitizenResponse = filteredComplaints.filter(
      (complaint) =>
        complaint.status === "Resolved" &&
        pendingVerificationIds.has(complaint.id)
    ).length;
    const withCoordinates = filteredComplaints.filter(
      (complaint) => complaint.location.coordinates !== null
    ).length;
    const jurisdictionChecks = filteredComplaints.filter(
      (complaint) =>
        complaint.location.jurisdictionStatus !==
        "Moodabidri TMC (Historical Ward Reference)"
    ).length;
    return {
      total: filteredComplaints.length,
      unresolved,
      awaitingCitizenResponse,
      withCoordinates,
      jurisdictionChecks,
    };
  }, [filteredComplaints, resolutions]);

  const categoryData = useMemo(() => {
    const categoryCounts = new Map<
      string,
      { category: string; total: number; unresolved: number }
    >();
    filteredComplaints.forEach((complaint) => {
      const categoryName =
        getCategoryById(complaint.categoryId)?.name ?? "Uncategorized";
      const current = categoryCounts.get(complaint.categoryId) ?? {
        category: categoryName,
        total: 0,
        unresolved: 0,
      };
      current.total += 1;
      if (isActive(complaint.status)) current.unresolved += 1;
      categoryCounts.set(complaint.categoryId, current);
    });
    return Array.from(categoryCounts.values()).sort(
      (left, right) => right.total - left.total
    );
  }, [filteredComplaints]);

  const statusData = useMemo(() => {
    const counts = new Map<ComplaintStatus, number>();
    filteredComplaints.forEach((complaint) => {
      counts.set(complaint.status, (counts.get(complaint.status) ?? 0) + 1);
    });
    return Array.from(counts, ([status, count]) => ({ status, count }));
  }, [filteredComplaints]);

  const priorityData = useMemo(() => {
    const counts = new Map<string, number>();
    filteredComplaints.forEach((complaint) => {
      const priority = complaint.officerPriority ?? "Unassigned";
      counts.set(priority, (counts.get(priority) ?? 0) + 1);
    });
    return Array.from(counts, ([priority, count]) => ({ priority, count }));
  }, [filteredComplaints]);

  const activeTrend = useMemo(
    () => buildActiveTrend(filteredComplaints),
    [filteredComplaints]
  );

  const localityData = useMemo(() => {
    const counts = new Map<
      string,
      { locality: string; total: number; unresolved: number }
    >();
    filteredComplaints.forEach((complaint) => {
      const key =
        complaint.location.localityReferenceId ??
        complaint.location.planningAreaSettlementId ??
        complaint.location.localityDisplayLabel;
      const name =
        (complaint.location.localityReferenceId
          ? getLocalityById(complaint.location.localityReferenceId)?.localityName
          : null) ?? getLocationLabel(complaint);
      const current = counts.get(key) ?? {
        locality: name,
        total: 0,
        unresolved: 0,
      };
      current.total += 1;
      if (isActive(complaint.status)) current.unresolved += 1;
      counts.set(key, current);
    });
    return Array.from(counts.values()).sort(
      (left, right) => right.total - left.total
    );
  }, [filteredComplaints]);

  const mapPoints: CivicPulseMapPoint[] = useMemo(
    () =>
      filteredComplaints.flatMap((complaint) => {
        if (!complaint.location.coordinates) return [];
        return [
          {
            id: complaint.referenceNumber,
            category:
              getCategoryById(complaint.categoryId)?.name ?? "Uncategorized",
            status: complaint.status,
            locality: complaint.location.localityReferenceId
              ? getLocalityById(complaint.location.localityReferenceId)
                  ?.localityName ?? "Historical locality reference"
              : "Location pin; locality not supplied",
            coordinates: complaint.location.coordinates,
          },
        ];
      }),
    [filteredComplaints]
  );

  const wardOptions = Array.from(
    new Set(
      complaints.map((complaint) =>
        complaint.location.wardNumber === null
          ? "unassigned"
          : String(complaint.location.wardNumber)
      )
    )
  ).sort((left, right) => {
    if (left === "unassigned") return 1;
    if (right === "unassigned") return -1;
    return Number(left) - Number(right);
  });
  const localityOptions = Array.from(
    new Set(
      complaints.map(
        (complaint) =>
          complaint.location.localityReferenceId ?? "unassigned"
      )
    )
  ).sort((left, right) => {
    if (left === "unassigned") return 1;
    if (right === "unassigned") return -1;
    return left.localeCompare(right);
  });

  const resetFilters = () => {
    setCategoryFilter("");
    setStatusFilter("All");
    setPriorityFilter("");
    setWardFilter("");
    setLocalityFilter("");
  };

  const hasComplaints = complaints.length > 0;

  return (
    <AppShell showSidebar={false}>
      <div className="space-y-6">
        <header className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="neutral">CivicPulse · synthetic demo data</Badge>
            <Badge tone="warning">Not official municipal statistics</Badge>
          </div>
          <h1 className="font-heading text-2xl font-bold text-charcoal sm:text-3xl">
            CivicPulse — Public Accountability &amp; Analytics
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-slate-muted">
            Charts and location markers are calculated from records loaded from
            the CivicProof backend. Markers use only coordinates supplied with a synthetic
            report; no ward boundaries, hotspot polygons, or jurisdiction
            claims are inferred.
          </p>
        </header>

        {!hasComplaints ? (
          <EmptyState
            title="No synthetic reports available"
            description="Submit a demo complaint or restore the initial synthetic records to populate CivicPulse."
          />
        ) : (
          <>
            <Card>
              <CardHeader
                title="Filter backend records"
                description="Filters update all summaries, charts, the location list, and map markers."
                action={
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-xs font-semibold text-forest underline-offset-4 hover:underline"
                  >
                    Clear filters
                  </button>
                }
              />
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <label className="text-xs font-medium text-charcoal">
                  Service category
                  <select
                    value={categoryFilter}
                    onChange={(event) => setCategoryFilter(event.target.value)}
                    className="mt-1 block h-10 w-full rounded-lg border border-border bg-ivory px-3 text-sm font-normal"
                  >
                    <option value="">All categories</option>
                    {CIVIC_SERVICE_CATEGORIES.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-medium text-charcoal">
                  Workflow status
                  <select
                    value={statusFilter}
                    onChange={(event) =>
                      setStatusFilter(event.target.value as "All" | ComplaintStatus)
                    }
                    className="mt-1 block h-10 w-full rounded-lg border border-border bg-ivory px-3 text-sm font-normal"
                  >
                    <option value="All">All statuses</option>
                    {(
                      [
                        "Submitted",
                        "Under Review",
                        "Assigned",
                        "In Progress",
                        "Resolved",
                        "Reopened",
                      ] as const
                    ).map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-medium text-charcoal">
                  Officer operational priority
                  <select
                    value={priorityFilter}
                    onChange={(event) => setPriorityFilter(event.target.value)}
                    className="mt-1 block h-10 w-full rounded-lg border border-border bg-ivory px-3 text-sm font-normal"
                  >
                    <option value="">All priorities</option>
                    <option value="Unassigned">Not assigned</option>
                    {PRIORITIES.map((priority) => (
                      <option key={priority} value={priority}>
                        {priority}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-medium text-charcoal">
                  Historical ward identifier
                  <select
                    value={wardFilter}
                    onChange={(event) => setWardFilter(event.target.value)}
                    className="mt-1 block h-10 w-full rounded-lg border border-border bg-ivory px-3 text-sm font-normal"
                  >
                    <option value="">All wards / unassigned</option>
                    {wardOptions.map((ward) => (
                      <option key={ward} value={ward}>
                        {ward === "unassigned" ? "No ward assigned" : `Ward ${ward}`}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-medium text-charcoal">
                  Historical locality
                  <select
                    value={localityFilter}
                    onChange={(event) => setLocalityFilter(event.target.value)}
                    className="mt-1 block h-10 w-full rounded-lg border border-border bg-ivory px-3 text-sm font-normal"
                  >
                    <option value="">All localities</option>
                    {localityOptions.map((localityId) => (
                      <option key={localityId} value={localityId}>
                        {localityId === "unassigned"
                          ? "No historical locality"
                          : getLocalityById(localityId)?.localityName ??
                            "Historical locality"}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </Card>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
              <Card>
                <p className="text-xs font-medium text-slate-muted">
                  Reports matching filters
                </p>
                <p className="mt-1 font-heading text-2xl font-bold text-charcoal">
                  {metrics.total}
                </p>
              </Card>
              <Card>
                <p className="text-xs font-medium text-slate-muted">
                  Active / unresolved
                </p>
                <p className="mt-1 font-heading text-2xl font-bold text-emerald-deep">
                  {metrics.unresolved}
                </p>
              </Card>
              <Card>
                <p className="text-xs font-medium text-slate-muted">
                  Awaiting citizen response
                </p>
                <p className="mt-1 font-heading text-2xl font-bold text-charcoal">
                  {metrics.awaitingCitizenResponse}
                </p>
              </Card>
              <Card>
                <p className="text-xs font-medium text-slate-muted">
                  With supplied coordinates
                </p>
                <p className="mt-1 font-heading text-2xl font-bold text-charcoal">
                  {metrics.withCoordinates}
                </p>
              </Card>
              <Card>
                <p className="text-xs font-medium text-slate-muted">
                  Need jurisdiction check
                </p>
                <p className="mt-1 font-heading text-2xl font-bold text-[var(--civic-warning-text)]">
                  {metrics.jurisdictionChecks}
                </p>
              </Card>
            </div>

            {filteredComplaints.length === 0 ? (
              <EmptyState
                title="No reports match these filters"
                description="Change or clear the selected category, status, priority, or ward filters."
              />
            ) : (
              <>
                <div className="grid gap-6 xl:grid-cols-2">
                  <Card>
                    <CardHeader
                      title="Reports by service category"
                      description="Reported category and active cases from current records."
                    />
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={categoryData} margin={{ bottom: 36 }}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis
                            dataKey="category"
                            angle={-25}
                            textAnchor="end"
                            interval={0}
                            height={65}
                            tick={{ fontSize: 10 }}
                          />
                          <YAxis allowDecimals={false} />
                          <Tooltip />
                          <Bar dataKey="total" name="Reports" fill="#133c2d" />
                          <Bar
                            dataKey="unresolved"
                            name="Active / unresolved"
                            fill="#8fb369"
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </Card>

                  <Card>
                    <CardHeader
                      title="Workflow status distribution"
                      description="Operational complaint status; resolution verification is tracked separately."
                    />
                    {statusData.length > 0 ? (
                      <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={statusData}
                              dataKey="count"
                              nameKey="status"
                              cx="50%"
                              cy="50%"
                              outerRadius={92}
                              label
                            >
                              {statusData.map((item, index) => (
                                <Cell
                                  key={item.status}
                                  fill={CHART_COLORS[index % CHART_COLORS.length]}
                                />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <p className="text-sm text-slate-muted">
                        No status data is available for this filter.
                      </p>
                    )}
                  </Card>

                  <Card>
                    <CardHeader
                      title="Officer operational priority"
                      description="Independent from citizen-reported severity and advisory AI severity."
                    />
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={priorityData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="priority" tick={{ fontSize: 11 }} />
                          <YAxis allowDecimals={false} />
                          <Tooltip />
                          <Bar dataKey="count" name="Reports" fill="#1e6b4d" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </Card>

                  <Card>
                    <CardHeader
                      title="Active case trend"
                      description="Reconstructed from status timeline events on the recorded dates; not a forecast."
                    />
                    {activeTrend.length > 0 ? (
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={activeTrend}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                            <YAxis allowDecimals={false} />
                            <Tooltip />
                            <Line
                              type="monotone"
                              dataKey="active"
                              name="Active / unresolved"
                              stroke="#133c2d"
                              strokeWidth={2}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <p className="text-sm text-slate-muted">
                        No timeline events are available.
                      </p>
                    )}
                  </Card>
                </div>

                <div className="grid gap-6 xl:grid-cols-12">
                  <Card className="xl:col-span-8">
                    <CardHeader
                      title="Georeferenced synthetic reports"
                      description="OpenStreetMap background; markers are report-supplied points only, not verified addresses or boundaries."
                      action={
                        <Badge tone="neutral">
                          {mapPoints.length} mapped of {filteredComplaints.length}
                        </Badge>
                      }
                    />
                    {mapPoints.length > 0 ? (
                      <CivicPulseMap points={mapPoints} />
                    ) : (
                      <p className="rounded-lg border border-dashed border-border bg-ivory p-6 text-sm text-slate-muted">
                        No matching complaints have supplied map coordinates.
                        Locality summaries remain available below.
                      </p>
                    )}
                    <p className="mt-2 text-xs text-slate-muted">
                      Moodabidri center coordinates are used only to frame the
                      map. No ward polygons or TMC boundary are drawn.
                    </p>
                  </Card>

                  <Card className="xl:col-span-4">
                    <CardHeader
                      title="Location summary"
                      description="Counts grouped by supplied historical locality or display label; not a boundary map."
                    />
                    {localityData.length > 0 ? (
                      <ul className="space-y-2">
                        {localityData.map((item) => (
                          <li
                            key={item.locality}
                            className="rounded-lg border border-border-subtle bg-ivory p-3"
                          >
                            <p className="text-sm font-semibold text-charcoal">
                              {item.locality}
                            </p>
                            <p className="mt-1 text-xs text-slate-muted">
                              {item.total} report{item.total === 1 ? "" : "s"} ·{" "}
                              {item.unresolved} active / unresolved
                            </p>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-slate-muted">
                        No locality information is available.
                      </p>
                    )}
                  </Card>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
