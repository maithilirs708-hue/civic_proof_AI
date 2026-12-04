import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Database,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";
import { VerificationBadge } from "@/components/ui/VerificationBadge";
import {
  CIVIC_SERVICE_CATEGORIES,
  MOODABIDRI_LOCALITIES,
  MOODABIDRI_MUNICIPALITY,
  MOODABIDRI_WARDS,
} from "@/data/moodabidri";

export default function HomePage() {
  return (
    <AppShell>
      <div className="space-y-8">
        <section className="rounded-2xl border border-border bg-forest p-6 text-ivory sm:p-10">
          <div className="max-w-3xl space-y-4">
            <Badge
              tone="lime"
              className="border-ivory/20 bg-ivory/10 text-ivory"
            >
              Phase 2 Foundation — {MOODABIDRI_MUNICIPALITY.shortName}
            </Badge>
            <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
              Report a local problem. Follow its progress. Verify the repair.
            </h1>
            <p className="text-sm leading-relaxed text-ivory/85 sm:text-base">
              CivicProof AI connects citizens and municipal officers in{" "}
              {MOODABIDRI_MUNICIPALITY.name},{" "}
              {MOODABIDRI_MUNICIPALITY.district} District,{" "}
              {MOODABIDRI_MUNICIPALITY.state} with transparent accountability
              from initial report to verified resolution evidence.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/local-context"
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-ivory px-4 text-sm font-semibold text-forest transition-colors hover:bg-surface-muted"
              >
                <Database className="h-4 w-4" aria-hidden="true" />
                <span>Explore Moodabidri data layer</span>
              </Link>
              <Link
                href="/citizen/report"
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-ivory/30 bg-transparent px-4 text-sm font-medium text-ivory transition-colors hover:bg-ivory/10"
              >
                <span>Report route shell</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card>
            <div className="flex items-start justify-between gap-2">
              <MapPin
                className="h-5 w-5 text-emerald-deep"
                aria-hidden="true"
              />
              <VerificationBadge
                status={MOODABIDRI_MUNICIPALITY.verificationStatus}
              />
            </div>
            <h2 className="mt-3 font-heading text-base font-semibold text-charcoal">
              {MOODABIDRI_MUNICIPALITY.urbanLocalBody}
            </h2>
            <p className="mt-1 text-sm text-slate-muted">
              {MOODABIDRI_MUNICIPALITY.taluk} Taluk,{" "}
              {MOODABIDRI_MUNICIPALITY.district} District,{" "}
              {MOODABIDRI_MUNICIPALITY.state}.
            </p>
          </Card>

          <Card>
            <div className="flex items-start justify-between gap-2">
              <Database
                className="h-5 w-5 text-emerald-deep"
                aria-hidden="true"
              />
              <VerificationBadge status="Historical government reference" />
            </div>
            <h2 className="mt-3 font-heading text-base font-semibold text-charcoal">
              {MOODABIDRI_WARDS.length} Wards &amp;{" "}
              {MOODABIDRI_LOCALITIES.length} Historical Localities
            </h2>
            <p className="mt-1 text-sm text-slate-muted">
              Wards 1–23 configured as numbered identifiers; locality references
              preserve 2022 works provenance without inventing ward names.
            </p>
          </Card>

          <Card>
            <div className="flex items-start justify-between gap-2">
              <ShieldCheck
                className="h-5 w-5 text-emerald-deep"
                aria-hidden="true"
              />
              <Badge tone="neutral">Foundation Ready</Badge>
            </div>
            <h2 className="mt-3 font-heading text-base font-semibold text-charcoal">
              {CIVIC_SERVICE_CATEGORIES.length} Service Categories
            </h2>
            <p className="mt-1 text-sm text-slate-muted">
              Mapped to functional service groups and configurable demonstration
              SLA targets rather than invented municipal departments.
            </p>
          </Card>
        </div>

        <Card>
          <CardHeader
            title="Configurable Civic Service Categories"
            description="Application service categories and functional groups used across Citizen submission and Officer triage."
          />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {CIVIC_SERVICE_CATEGORIES.map((category) => (
              <div
                key={category.id}
                className="rounded-lg border border-border-subtle bg-ivory p-3.5"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-emerald-deep"
                    aria-hidden="true"
                  />
                  <h3 className="font-heading text-sm font-semibold text-charcoal">
                    {category.name}
                  </h3>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-muted">
                  {category.description}
                </p>
                <p className="mt-2 text-[11px] font-medium text-forest">
                  {category.functionalServiceGroup}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
