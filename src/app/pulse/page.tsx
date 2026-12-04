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
  getPlanningSettlementById,
} from "@/data/moodabidri";
import type {
  Complaint,
  ComplaintLocation,
  ComplaintStatus,
  OfficerPriority,
} from "@/types";
import { useDemoStore } from "@/services/demoStore";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/States";
import { formatShortDate } from "@/lib/formatters";
import type { CivicPulseMapPoint } from "@/components/maps/CivicPulseMap";
import {
  clusterCoordinatePoints,
  getJurisdictionCaution,
  getLocalityGroupKey,
  isValidCoordinate,
  SPATIAL_CLUSTER_RADIUS_METERS,
} from "@/lib/geospatialAnalytics";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

function MapLoadingState() {
  const { text } = useInterfaceLanguage();
  return (
    <div className="flex h-80 items-center justify-center rounded-xl border border-border bg-surface-muted text-sm text-slate-muted sm:h-96">
      {text("Loading complaint location map...")}
    </div>
  );
}

const CivicPulseMap = dynamic(
  () =>
    import("@/components/maps/CivicPulseMap").then(
      (module) => module.CivicPulseMap
    ),
  {
    ssr: false,
    loading: () => <MapLoadingState />,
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
const CHART_COLORS = ["#133c2d", "#1e6b4d", "#567d3b", "#d9a441", "#8b2626"];

function ChartDataTable({
  summary,
  headers,
  rows,
}: {
  readonly summary: string;
  readonly headers: readonly string[];
  readonly rows: readonly {
    readonly id: string;
    readonly cells: readonly string[];
  }[];
}) {
  const { language, text } = useInterfaceLanguage();
  return (
    <details lang={language} className="mt-3 rounded-lg border border-border-subtle bg-ivory">
      <summary className="flex min-h-11 cursor-pointer items-center px-3 text-xs font-semibold text-forest underline underline-offset-2">
        {text(summary)}
      </summary>
      <div className="overflow-x-auto px-3 pb-3">
        <table className="min-w-full border-collapse text-left text-xs">
          <thead>
            <tr>
              {headers.map((header) => (
                <th
                  key={header}
                  scope="col"
                  className="border-b border-border px-2 py-2 font-semibold text-charcoal"
                >
                  {text(header)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                {row.cells.map((cell, index) => (
                  <td
                    key={`${row.id}-${headers[index]}`}
                    className="border-b border-border-subtle px-2 py-2 text-slate-muted"
                  >
                    {text(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

function isActive(status: ComplaintStatus): boolean {
  return ACTIVE_STATUSES.includes(status);
}

function buildActiveTrend(
  complaints: readonly Complaint[],
  language: "en" | "kn"
) {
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
      date: formatShortDate(`${dateKey}T12:00:00`, language),
      active: activeCount,
    };
  });
}

function getLocalityGroup(location: ComplaintLocation) {
  if (location.localityReferenceId) {
    const locality = getLocalityById(location.localityReferenceId);
    return {
      key: getLocalityGroupKey(location),
      label:
        locality?.localityName ||
        location.localityDisplayLabel.trim() ||
        "Historical locality reference",
      source: "Historical locality reference",
    };
  }
  if (location.planningAreaSettlementId) {
    const settlement = getPlanningSettlementById(
      location.planningAreaSettlementId
    );
    return {
      key: getLocalityGroupKey(location),
      label:
        settlement?.name ||
        location.localityDisplayLabel.trim() ||
        "Planning-area settlement",
      source:
        settlement?.jurisdictionStatus ===
        "Local Planning Area (Outside Verified TMC Boundary)"
          ? "Wider Local Planning Area settlement"
          : settlement
            ? "Historical municipal planning-area reference"
            : "Planning-area identifier; assignment unverified",
    };
  }
  return {
    key: getLocalityGroupKey(location),
    label: location.localityDisplayLabel.trim() || "Locality not supplied",
    source: location.localityDisplayLabel.trim()
      ? "Reported locality text"
      : "Not supplied",
  };
}

export default function CivicPulsePage() {
  const { language, text } = useInterfaceLanguage();
  const { complaints, resolutions, isLoading, storageWarning } =
    useDemoStore();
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
          getLocalityGroupKey(complaint.location) !== localityFilter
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
    const validCoordinates = filteredComplaints.filter((complaint) =>
      isValidCoordinate(complaint.location.coordinates)
    ).length;
    const withLocality = filteredComplaints.filter((complaint) => {
      const location = complaint.location;
      return Boolean(
        location.localityReferenceId ||
          location.planningAreaSettlementId ||
          location.localityDisplayLabel.trim()
      );
    }).length;
    const withLandmarkOrAddress = filteredComplaints.filter((complaint) =>
      Boolean(complaint.location.landmarkOrAddress.trim())
    ).length;
    const jurisdictionWarnings = filteredComplaints.length;
    return {
      total: filteredComplaints.length,
      unresolved,
      awaitingCitizenResponse,
      validCoordinates,
      missingCoordinates: filteredComplaints.length - validCoordinates,
      withLocality,
      withLandmarkOrAddress,
      jurisdictionWarnings,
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
        category: text(categoryName),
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
  }, [filteredComplaints, text]);

  const statusData = useMemo(() => {
    const counts = new Map<ComplaintStatus, number>();
    filteredComplaints.forEach((complaint) => {
      counts.set(complaint.status, (counts.get(complaint.status) ?? 0) + 1);
    });
    return Array.from(counts, ([status, count]) => ({ status: text(status), count }));
  }, [filteredComplaints, text]);

  const priorityData = useMemo(() => {
    const counts = new Map<string, number>();
    filteredComplaints.forEach((complaint) => {
      const priority = complaint.officerPriority ?? "Unassigned";
      counts.set(priority, (counts.get(priority) ?? 0) + 1);
    });
    return Array.from(counts, ([priority, count]) => ({ priority: text(priority), count }));
  }, [filteredComplaints, text]);

  const activeTrend = useMemo(
    () => buildActiveTrend(filteredComplaints, language),
    [filteredComplaints, language]
  );

  const localityData = useMemo(() => {
    const counts = new Map<
      string,
      {
        key: string;
        locality: string;
        source: string;
        total: number;
        unresolved: number;
        georeferenced: number;
        jurisdictionWarnings: number;
      }
    >();
    filteredComplaints.forEach((complaint) => {
      const group = getLocalityGroup(complaint.location);
      const current = counts.get(group.key) ?? {
        key: group.key,
        locality: group.label,
        source: group.source,
        total: 0,
        unresolved: 0,
        georeferenced: 0,
        jurisdictionWarnings: 0,
      };
      current.total += 1;
      if (isActive(complaint.status)) current.unresolved += 1;
      if (isValidCoordinate(complaint.location.coordinates)) {
        current.georeferenced += 1;
      }
      current.jurisdictionWarnings += 1;
      counts.set(group.key, current);
    });
    return Array.from(counts.values()).sort(
      (left, right) =>
        right.total - left.total || left.locality.localeCompare(right.locality)
    );
  }, [filteredComplaints]);

  const mapPoints: CivicPulseMapPoint[] = useMemo(
    () =>
      filteredComplaints.flatMap((complaint) => {
        if (!isValidCoordinate(complaint.location.coordinates)) return [];
        const localityGroup = getLocalityGroup(complaint.location);
        return [
          {
            id: complaint.referenceNumber,
            category: getCategoryById(complaint.categoryId)?.name ?? "Uncategorized",
            status: complaint.status,
            locality: `${localityGroup.source}: ${localityGroup.label}`,
            jurisdictionCaution: getJurisdictionCaution(
              complaint.location.jurisdictionStatus
            ),
            coordinates: complaint.location.coordinates,
          },
        ];
      }),
    [filteredComplaints]
  );
  const spatialClusters = useMemo(
    () => clusterCoordinatePoints(mapPoints),
    [mapPoints]
  );

  const wardOptions = useMemo(
    () =>
      Array.from(
        new Set(
          complaints.map((complaint) =>
            complaint.location.wardNumber === null
              ? "unassigned"
              : String(complaint.location.wardNumber)
          )
        )
      )
        .sort((left, right) => {
          if (left === "unassigned") return 1;
          if (right === "unassigned") return -1;
          return Number(left) - Number(right);
        }),
    [complaints]
  );
  const localityOptions = useMemo(() => {
    const options = new Map<
      string,
      { label: string; source: string }
    >();
    complaints.forEach((complaint) => {
      const group = getLocalityGroup(complaint.location);
      options.set(group.key, { label: group.label, source: group.source });
    });
    return Array.from(options, ([key, group]) => ({ key, ...group })).sort(
      (left, right) => left.label.localeCompare(right.label)
    );
  }, [complaints]);
  const jurisdictionCautions = useMemo(
    () =>
      filteredComplaints.map((complaint) => ({
        referenceNumber: complaint.referenceNumber,
        locality: getLocalityGroup(complaint.location),
        caution: getJurisdictionCaution(
          complaint.location.jurisdictionStatus
        ),
      })),
    [filteredComplaints]
  );
  const missingCoordinateComplaints = useMemo(
    () =>
      filteredComplaints.filter(
        (complaint) => !isValidCoordinate(complaint.location.coordinates)
      ),
    [filteredComplaints]
  );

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
            <Badge tone="neutral">{text("CivicPulse · synthetic demo data")}</Badge>
            <Badge tone="warning">{text("Not official municipal statistics")}</Badge>
          </div>
          <h1 className="font-heading text-2xl font-bold text-charcoal sm:text-3xl">
            {text("CivicPulse — Public Accountability & Analytics")}
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-slate-muted">
            {text("Charts, locality counts, and proximity clusters use records loaded from the CivicProof backend. Clusters apply a simple distance rule to report-supplied coordinates; they are not official hotspots. No ward boundaries, hotspot polygons, or jurisdiction claims are inferred.")}
          </p>
        </header>

        {storageWarning ? (
          <div
            role="alert"
            className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900"
          >
            {text("CivicPulse could not load backend records:")} {text(storageWarning)}
          </div>
        ) : null}

        {isLoading ? (
          <Card>
            <p className="text-sm text-slate-muted">
              {text("Loading complaint and location analytics…")}
            </p>
          </Card>
        ) : storageWarning ? null : !hasComplaints ? (
          <EmptyState
            title={text("No synthetic reports available")}
            description={text("Submit a demo complaint or restore the initial synthetic records to populate CivicPulse.")}
          />
        ) : (
          <>
            <Card>
              <CardHeader
                title={text("Filter backend records")}
                description={text("Filters update all summaries, charts, the location list, and map markers.")}
                action={
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-xs font-semibold text-forest underline-offset-4 hover:underline"
                  >
                    {text("Clear filters")}
                  </button>
                }
              />
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <label className="text-xs font-medium text-charcoal">
                  {text("Service category")}
                  <select
                    value={categoryFilter}
                    onChange={(event) => setCategoryFilter(event.target.value)}
                    className="mt-1 block h-11 w-full rounded-lg border border-border bg-ivory px-3 text-sm font-normal"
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
                  {text("Workflow status")}
                  <select
                    value={statusFilter}
                    onChange={(event) =>
                      setStatusFilter(event.target.value as "All" | ComplaintStatus)
                    }
                    className="mt-1 block h-11 w-full rounded-lg border border-border bg-ivory px-3 text-sm font-normal"
                  >
                    <option value="All">{text("All statuses")}</option>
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
                        {text(status)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-medium text-charcoal">
                  {text("Officer operational priority")}
                  <select
                    value={priorityFilter}
                    onChange={(event) => setPriorityFilter(event.target.value)}
                    className="mt-1 block h-11 w-full rounded-lg border border-border bg-ivory px-3 text-sm font-normal"
                  >
                    <option value="">{text("All priorities")}</option>
                    <option value="Unassigned">{text("Not assigned")}</option>
                    {PRIORITIES.map((priority) => (
                      <option key={priority} value={priority}>
                        {text(priority)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-medium text-charcoal">
                  {text("Historical ward identifier")}
                  <select
                    value={wardFilter}
                    onChange={(event) => setWardFilter(event.target.value)}
                    className="mt-1 block h-11 w-full rounded-lg border border-border bg-ivory px-3 text-sm font-normal"
                  >
                    <option value="">{text("All wards / unassigned")}</option>
                    {wardOptions.map((ward) => (
                      <option key={ward} value={ward}>
                        {ward === "unassigned" ? text("No ward assigned") : text(`Ward ${ward}`)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-medium text-charcoal">
                  {text("Supplied locality / settlement")}
                  <select
                    value={localityFilter}
                    onChange={(event) => setLocalityFilter(event.target.value)}
                    className="mt-1 block h-11 w-full rounded-lg border border-border bg-ivory px-3 text-sm font-normal"
                  >
                    <option value="">{text("All localities")}</option>
                    {localityOptions.map((locality) => (
                      <option key={locality.key} value={locality.key}>
                        {text(`${locality.source}: ${locality.label}`)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </Card>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <Card>
                <p className="text-xs font-medium text-slate-muted">
                  {text("Reports matching filters")}
                </p>
                <p className="mt-1 font-heading text-2xl font-bold text-charcoal">
                  {metrics.total}
                </p>
              </Card>
              <Card>
                <p className="text-xs font-medium text-slate-muted">
                  {text("Active / unresolved")}
                </p>
                <p className="mt-1 font-heading text-2xl font-bold text-emerald-deep">
                  {metrics.unresolved}
                </p>
              </Card>
              <Card>
                <p className="text-xs font-medium text-slate-muted">
                  {text("Awaiting citizen response")}
                </p>
                <p className="mt-1 font-heading text-2xl font-bold text-charcoal">
                  {metrics.awaitingCitizenResponse}
                </p>
              </Card>
              <Card>
                <p className="text-xs font-medium text-slate-muted">
                  {text("Valid supplied coordinates")}
                </p>
                <p className="mt-1 font-heading text-2xl font-bold text-charcoal">
                  {metrics.validCoordinates}
                </p>
              </Card>
              <Card>
                <p className="text-xs font-medium text-slate-muted">
                  {text("Missing / invalid coordinates")}
                </p>
                <p className="mt-1 font-heading text-2xl font-bold text-[var(--civic-warning-text)]">
                  {metrics.missingCoordinates}
                </p>
              </Card>
              <Card>
                <p className="text-xs font-medium text-slate-muted">
                  {text("Locality / settlement supplied")}
                </p>
                <p className="mt-1 font-heading text-2xl font-bold text-charcoal">
                  {metrics.withLocality}
                </p>
              </Card>
              <Card>
                <p className="text-xs font-medium text-slate-muted">
                  {text("Landmark / address supplied")}
                </p>
                <p className="mt-1 font-heading text-2xl font-bold text-charcoal">
                  {metrics.withLandmarkOrAddress}
                </p>
              </Card>
              <Card>
                <p className="text-xs font-medium text-slate-muted">
                  {text("Jurisdiction cautions")}
                </p>
                <p className="mt-1 font-heading text-2xl font-bold text-[var(--civic-warning-text)]">
                  {metrics.jurisdictionWarnings}
                </p>
                <p className="mt-1 text-[11px] text-slate-muted">
                  {text("Supplied statuses only; no boundary test is performed.")}
                </p>
              </Card>
            </div>

            {filteredComplaints.length > 0 ? (
              <Card>
                <CardHeader
                  title={text("Location completeness and jurisdiction cautions")}
                  description={text("Missing coordinates exclude a report from clustering, not from locality totals. Historical TMC references are not current boundary verification.")}
                />
                <div className="grid gap-5 lg:grid-cols-2">
                  <section aria-labelledby="missing-coordinates-heading">
                    <h2
                      id="missing-coordinates-heading"
                      className="text-sm font-semibold text-charcoal"
                    >
                      {text("Missing or invalid coordinates")} ({metrics.missingCoordinates})
                    </h2>
                    {missingCoordinateComplaints.length ? (
                      <ul className="mt-2 space-y-2">
                        {missingCoordinateComplaints.slice(0, 5).map((complaint) => (
                          <li
                            key={complaint.id}
                            className="rounded-lg border border-border-subtle bg-ivory p-3 text-xs"
                          >
                            <span className="font-semibold text-charcoal">
                              {complaint.referenceNumber}
                            </span>
                            <span className="ml-2 text-slate-muted">
                              {text(getLocalityGroup(complaint.location).label)}
                            </span>
                            <p className="mt-1 text-slate-muted">
                              {text("No usable supplied coordinate; excluded from the map and spatial clusters.")}
                            </p>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-xs text-slate-muted">
                        {text("All filtered records have valid supplied coordinate pairs.")}
                      </p>
                    )}
                    {missingCoordinateComplaints.length > 5 ? (
                      <p className="mt-2 text-xs text-slate-muted">
                        {text(`And ${missingCoordinateComplaints.length - 5} more records without usable coordinates.`)}
                      </p>
                    ) : null}
                  </section>
                  <section aria-labelledby="jurisdiction-cautions-heading">
                    <h2
                      id="jurisdiction-cautions-heading"
                      className="text-sm font-semibold text-charcoal"
                    >
                      {text("Jurisdiction status warnings")}
                    </h2>
                    <ul className="mt-2 space-y-2">
                      {jurisdictionCautions.slice(0, 5).map((item) => (
                        <li
                          key={item.referenceNumber}
                          className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950"
                        >
                          <span className="font-semibold">
                            {item.referenceNumber} · {text(item.locality.label)}
                          </span>
                          <p className="mt-1">{text(item.caution)}</p>
                        </li>
                      ))}
                    </ul>
                    {jurisdictionCautions.length > 5 ? (
                      <p className="mt-2 text-xs text-slate-muted">
                        {text(`And ${jurisdictionCautions.length - 5} more records with jurisdiction cautions.`)}
                      </p>
                    ) : null}
                  </section>
                </div>
              </Card>
            ) : null}

            {filteredComplaints.length === 0 ? (
              <EmptyState
                title={text("No reports match these filters")}
                description={text("Change or clear the selected category, status, priority, or ward filters.")}
              />
            ) : (
              <>
                <div className="grid gap-6 xl:grid-cols-2">
                  <Card>
                    <CardHeader
                      title={text("Reports by service category")}
                      description={text("Reported category and active cases from current records.")}
                    />
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart accessibilityLayer data={categoryData} margin={{ bottom: 36 }}>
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
                          <Bar dataKey="total" name={text("Reports")} fill="#133c2d" />
                          <Bar
                            dataKey="unresolved"
                            name={text("Active / unresolved")}
                            fill="#567d3b"
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <ChartDataTable
                      summary={text("View category chart data")}
                      headers={["Category", "Reports", "Active / unresolved"].map(text)}
                      rows={categoryData.map((item) => ({
                        id: item.category,
                        cells: [
                          item.category,
                          String(item.total),
                          String(item.unresolved),
                        ],
                      }))}
                    />
                  </Card>

                  <Card>
                    <CardHeader
                      title={text("Workflow status distribution")}
                      description={text("Operational complaint status; resolution verification is tracked separately.")}
                    />
                    {statusData.length > 0 ? (
                      <>
                        <div className="h-72">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart accessibilityLayer>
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
                      <ChartDataTable
                        summary={text("View status chart data")}
                        headers={["Workflow status", "Reports"].map(text)}
                        rows={statusData.map((item) => ({
                          id: item.status,
                          cells: [item.status, String(item.count)],
                        }))}
                      />
                      </>
                    ) : (
                      <p className="text-sm text-slate-muted">
                        {text("No status data is available for this filter.")}
                      </p>
                    )}
                  </Card>

                  <Card>
                    <CardHeader
                      title={text("Officer operational priority")}
                      description={text("Independent from citizen-reported severity and advisory AI severity.")}
                    />
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart accessibilityLayer data={priorityData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="priority" tick={{ fontSize: 11 }} />
                          <YAxis allowDecimals={false} />
                          <Tooltip />
                          <Bar dataKey="count" name={text("Reports")} fill="#1e6b4d" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <ChartDataTable
                      summary={text("View priority chart data")}
                      headers={["Officer priority", "Reports"].map(text)}
                      rows={priorityData.map((item) => ({
                        id: item.priority,
                        cells: [item.priority, String(item.count)],
                      }))}
                    />
                  </Card>

                  <Card>
                    <CardHeader
                      title={text("Active case trend")}
                      description={text("Reconstructed from status timeline events on the recorded dates; not a forecast.")}
                    />
                    {activeTrend.length > 0 ? (
                      <>
                        <div className="h-64">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart accessibilityLayer data={activeTrend}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                              <YAxis allowDecimals={false} />
                              <Tooltip />
                              <Line
                                type="monotone"
                                dataKey="active"
                                name={text("Active / unresolved")}
                                stroke="#133c2d"
                                strokeWidth={2}
                              />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      <ChartDataTable
                        summary={text("View active-trend chart data")}
                        headers={["Timeline date", "Active / unresolved"].map(text)}
                        rows={activeTrend.map((item) => ({
                          id: item.date,
                          cells: [item.date, String(item.active)],
                        }))}
                      />
                      </>
                    ) : (
                      <p className="text-sm text-slate-muted">
                        {text("No timeline events are available.")}
                      </p>
                    )}
                  </Card>
                </div>

                <div className="grid gap-6 xl:grid-cols-12">
                  <Card className="xl:col-span-8">
                    <CardHeader
                      title={text("Supplied-coordinate reports and potential hotspots")}
                      description={text("Pins use complaint-supplied coordinates. Cluster halos group records within the stated distance; they are not hotspot polygons or jurisdiction boundaries.")}
                      action={
                        <Badge tone={spatialClusters.length ? "warning" : "neutral"}>
                          {text(`${spatialClusters.length} potential hotspot group${spatialClusters.length === 1 ? "" : "s"}`)}
                        </Badge>
                      }
                    />
                    {mapPoints.length > 0 ? (
                      <CivicPulseMap
                        points={mapPoints}
                        clusters={spatialClusters}
                      />
                    ) : (
                      <p className="rounded-lg border border-dashed border-border bg-ivory p-6 text-sm text-slate-muted">
                        {text("No matching complaints have supplied map coordinates. Locality summaries remain available below.")}
                      </p>
                    )}
                    <p className="mt-2 text-xs text-slate-muted">
                      {text(`${mapPoints.length} of ${filteredComplaints.length} filtered reports have valid coordinates. A proximity cluster links reports within ${SPATIAL_CLUSTER_RADIUS_METERS} m of one actual supplied coordinate; cluster symbols are visual counts, not measured land areas. The map center is framing only; no ward polygons or TMC boundary are drawn.`)}
                    </p>
                    <ChartDataTable
                      summary="View mapped complaint records"
                      headers={[
                        "Reference",
                        "Category",
                        "Status",
                        "Reported locality",
                        "Latitude",
                        "Longitude",
                        "Jurisdiction caution",
                      ]}
                      rows={mapPoints.map((point) => ({
                        id: point.id,
                        cells: [
                          point.id,
                          point.category,
                          point.status,
                          point.locality,
                          String(point.coordinates.lat),
                          String(point.coordinates.lng),
                          point.jurisdictionCaution,
                        ],
                      }))}
                    />
                  </Card>

                  <Card className="xl:col-span-4">
                    <CardHeader
                      title={text("Location summary")}
                      description={text("Grouped only by supplied historical reference, LPA settlement identifier, or reported locality text; not a boundary map.")}
                    />
                    {localityData.length > 0 ? (
                      <ul className="space-y-2">
                        {localityData.map((item) => (
                          <li
                            key={item.key}
                            className="rounded-lg border border-border-subtle bg-ivory p-3"
                          >
                            <p className="text-sm font-semibold text-charcoal">
                              {text(item.locality)}
                            </p>
                            <p className="mt-1 text-[11px] text-slate-muted">
                              {text(item.source)}
                            </p>
                            <p className="mt-1 text-xs text-slate-muted">
                              {item.total} {text(item.total === 1 ? "report" : "reports")} ·{" "}
                              {item.unresolved} {text("active")} · {item.georeferenced} {text("with coordinates")} ·{" "}
                              {item.jurisdictionWarnings} {text(item.jurisdictionWarnings === 1 ? "jurisdiction caution" : "jurisdiction cautions")}
                            </p>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-slate-muted">
                        {text("No locality information is available.")}
                      </p>
                    )}
                    {localityData.length > 0 ? (
                      <ChartDataTable
                        summary={text("View locality summary data")}
                        headers={[
                          "Reported locality",
                          "Source",
                          "Reports",
                          "Active",
                          "With coordinates",
                          "Jurisdiction cautions",
                        ]}
                        rows={localityData.map((item) => ({
                          id: item.key,
                          cells: [
                            item.locality,
                            item.source,
                            String(item.total),
                            String(item.unresolved),
                            String(item.georeferenced),
                            String(item.jurisdictionWarnings),
                          ],
                        }))}
                      />
                    ) : null}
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
