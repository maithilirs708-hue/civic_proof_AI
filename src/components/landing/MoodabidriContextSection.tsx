import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Database, Info } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";
import { VerificationBadge } from "@/components/ui/VerificationBadge";
import {
  CIVIC_SERVICE_CATEGORIES,
  MOODABIDRI_LOCALITIES,
  MOODABIDRI_MUNICIPALITY,
  MOODABIDRI_PLANNING_AREA_SETTLEMENTS,
  MOODABIDRI_WARDS,
} from "@/data/moodabidri";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

const FEATURED_HISTORICAL_LOCALITIES = MOODABIDRI_LOCALITIES.slice(0, 6);

export function MoodabidriContextSection() {
  const { text } = useInterfaceLanguage();
  return (
    <section aria-labelledby="moodabidri-context-heading" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-deep">
            {text("Local grounding & data transparency")}
          </p>
          <h2
            id="moodabidri-context-heading"
            className="mt-1 font-heading text-2xl font-bold text-charcoal sm:text-3xl"
          >
            {text(`Configured for ${MOODABIDRI_MUNICIPALITY.urbanLocalBody}`)}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-muted">
            {text(`Local context is driven by a centralized configuration layer for ${MOODABIDRI_MUNICIPALITY.taluk} Taluk, ${MOODABIDRI_MUNICIPALITY.district} District, ${MOODABIDRI_MUNICIPALITY.state}. Unverified boundaries and historical references are labeled explicitly.`)}
          </p>
        </div>
        <Link
          href="/local-context"
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-medium text-charcoal transition-colors hover:bg-surface-muted"
        >
          <Database className="h-4 w-4 text-emerald-deep" aria-hidden="true" />
          <span>{text("View full source registry")}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-heading text-base font-semibold text-charcoal">
              {text(`${MOODABIDRI_WARDS.length} Numbered Wards`)}
            </h3>
            <VerificationBadge status="Historical government reference" />
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-muted">
            {text("Census of India records document Ward 1 through Ward 23 for")}{" "}
            {text(MOODABIDRI_MUNICIPALITY.shortName)}{" "}
            {text(". Current delimitation and boundary polygons remain marked")}{" "}
            <span className="font-medium text-charcoal">
              {text("Awaiting verification")}
            </span>
            .
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-heading text-base font-semibold text-charcoal">
              {text(`${MOODABIDRI_LOCALITIES.length} Historical Locality References`)}
            </h3>
            <Badge tone="lime">{text("2022 Works Record")}</Badge>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-muted">
            {text("Includes")}{" "}
            {FEATURED_HISTORICAL_LOCALITIES.map((l) => l.localityName).join(
              ", "
            )}
            {text(", and more—kept distinct from official ward names. Wards without supplied locality data show numbered identifiers only.")}
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-heading text-base font-semibold text-charcoal">
              {text("Local Planning Area Safeguard")}
            </h3>
            <Badge tone="warning">{text("Jurisdiction Check")}</Badge>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-muted">
            {text("Peripheral settlements in the wider planning area (")}
            {MOODABIDRI_PLANNING_AREA_SETTLEMENTS.filter(
              (s) =>
                s.jurisdictionStatus ===
                "Local Planning Area (Outside Verified TMC Boundary)"
            )
              .map((s) => s.name.replace("Parts of ", ""))
              .join(", ")}
            ) {text("display")}{" "}
            <span className="font-medium text-charcoal">
              &ldquo;{text("Jurisdiction verification required.")}&rdquo;
            </span>{" "}
            {text("and are never auto-assigned to Moodabidri TMC.")}
          </p>
        </Card>
      </div>

      <Card>
        <CardHeader
          title={text("Eight Configurable Civic Service Categories")}
          description={text("Application categories routed to functional service groups without inventing formal municipal department names.")}
          action={
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-muted">
              <Info className="h-3.5 w-3.5 text-emerald-deep" aria-hidden="true" />
              <span>{text("Configurable demo SLA targets")}</span>
            </span>
          }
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
                  {text(category.name)}
                </h3>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-muted">
                {text(category.description)}
              </p>
              <p className="mt-2 text-[11px] font-medium text-forest">
                {text(category.functionalServiceGroup)}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </section>
  );
}
