"use client";

import React from "react";
import { ExternalLink, Info } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";
import { VerificationBadge } from "@/components/ui/VerificationBadge";
import {
  MOODABIDRI_LOCALITIES,
  MOODABIDRI_MUNICIPALITY,
  MOODABIDRI_PLANNING_AREA_SETTLEMENTS,
  MOODABIDRI_SOURCES,
  MOODABIDRI_WARDS,
} from "@/data/moodabidri";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

export default function LocalContextPage() {
  const { text } = useInterfaceLanguage();
  return (
    <AppShell showSidebar>
      <div className="space-y-6">
        <div>
          <Badge tone="emerald">{text("Centralized Local Data Layer")}</Badge>
          <h1 className="mt-2 font-heading text-2xl font-bold text-charcoal sm:text-3xl">
            {text("Moodabidri Administrative Context & Provenance")}
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-muted">
            {text("Every ward identifier, historical locality reference, and planning area note below is sourced explicitly and tagged with its current verification status. Historical references are never presented as verified official ward names or boundaries.")}
          </p>
        </div>

        <Card>
          <CardHeader
            title={text("Urban Local Body Identity")}
            description={text("Official administrative hierarchy for the Moodabidri demonstration.")}
            action={
              <VerificationBadge
                status={MOODABIDRI_MUNICIPALITY.verificationStatus}
              />
            }
          />
          <dl className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <dt className="text-xs font-medium text-slate-muted">
                {text("Urban Local Body")}
              </dt>
              <dd className="mt-0.5 font-semibold text-charcoal">
                {text(MOODABIDRI_MUNICIPALITY.urbanLocalBody)} (
                {text(MOODABIDRI_MUNICIPALITY.shortName)})
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-muted">
                {text("Taluk & District")}
              </dt>
              <dd className="mt-0.5 font-semibold text-charcoal">
                {text(MOODABIDRI_MUNICIPALITY.taluk)},{" "}
                {text(MOODABIDRI_MUNICIPALITY.district)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-muted">
                {text("State & Country")}
              </dt>
              <dd className="mt-0.5 font-semibold text-charcoal">
                {text(MOODABIDRI_MUNICIPALITY.state)},{" "}
                {text(MOODABIDRI_MUNICIPALITY.country)}
              </dd>
            </div>
          </dl>
        </Card>

        <Card>
          <CardHeader
            title={text("Ward Identifiers (Ward 1 – Ward 23)")}
            description={text("Census of India records document 23 numbered wards. Wards without supplied historical localities show only their numbered identifier.")}
            action={<VerificationBadge status="Awaiting verification" />}
          />
          <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {MOODABIDRI_WARDS.map((ward) => {
              const localities = MOODABIDRI_LOCALITIES.filter(
                (loc) => loc.wardNumber === ward.wardNumber
              );
              return (
                <div
                  key={ward.wardNumber}
                  className="rounded-lg border border-border-subtle bg-ivory p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-heading text-sm font-semibold text-charcoal">
                      {text(ward.identifier)}
                    </span>
                    <Badge
                      tone={localities.length > 0 ? "lime" : "warning"}
                      className="text-[10px]"
                    >
                      {localities.length > 0
                        ? text("Historical ref")
                        : text("Numbered only")}
                    </Badge>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-muted">
                    {localities.length > 0
                      ? localities.map((l) => l.localityName).join("; ")
                      : text("No locality reference supplied; boundary awaiting verification.")}
                  </p>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <CardHeader
            title={text("Local Planning Area vs. Moodabidri TMC Jurisdiction")}
            description={text("Separate configurable dataset ensuring peripheral villages are not automatically assigned to Moodabidri TMC.")}
          />
          <div className="space-y-3">
            {MOODABIDRI_PLANNING_AREA_SETTLEMENTS.map((settlement) => (
              <div
                key={settlement.id}
                className="flex flex-col gap-2 rounded-lg border border-border-subtle bg-ivory p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-heading text-sm font-semibold text-charcoal">
                    {text(settlement.name)}
                  </p>
                  <p className="text-xs text-slate-muted">
                    {text(settlement.scopeDescription)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    tone={
                      settlement.jurisdictionStatus ===
                      "Local Planning Area (Outside Verified TMC Boundary)"
                        ? "warning"
                        : "emerald"
                    }
                  >
                    {text(settlement.warningMessage ===
                    "Jurisdiction verification required."
                      ? settlement.warningMessage
                      : settlement.jurisdictionStatus)}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader
            title={text("Official Reference Sources")}
            description={text("Source attributions preserved in the local configuration layer.")}
          />
          <div className="space-y-3">
            {MOODABIDRI_SOURCES.map((source) => (
              <div
                key={source.id}
                className="flex flex-col gap-2 rounded-lg border border-border-subtle bg-ivory p-3.5 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-heading text-sm font-semibold text-charcoal">
                      {text(source.title)}
                    </h3>
                    <VerificationBadge status={source.verificationStatus} />
                  </div>
                  <p className="text-xs text-slate-muted">
                    {source.publisher} · {text(source.sourceDate)}
                  </p>
                  <p className="flex items-start gap-1.5 text-xs text-charcoal">
                    <Info
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-deep"
                      aria-hidden="true"
                    />
                    <span>{text(source.notes)}</span>
                  </p>
                </div>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-forest underline-offset-4 hover:underline"
                >
                  <span>{text("Source URL")}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
