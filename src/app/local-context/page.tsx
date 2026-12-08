"use client";

import React from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";
import { VerificationBadge } from "@/components/ui/VerificationBadge";
import {
  INDIAN_STATES,
  INDIAN_DISTRICTS,
  INDIAN_MUNICIPALITIES,
  getStateById,
  getDistrictById,
  municipalityToPlanningSettlement,
} from "@/data/india-locations";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

export default function LocalContextPage() {
  const { text } = useInterfaceLanguage();
  const stateCount = INDIAN_STATES.length;
  const districtCount = INDIAN_DISTRICTS.length;
  const municipalityCount = INDIAN_MUNICIPALITIES.length;
  const verifiedWardMunicipalities = INDIAN_MUNICIPALITIES.filter(
    (m) => m.wardDataAvailable
  ).length;

  return (
    <AppShell showSidebar>
      <div className="space-y-6">
        <div>
          <Badge tone="emerald">{text("Municipal Registry")}</Badge>
          <h1 className="mt-2 font-heading text-2xl font-bold text-charcoal sm:text-3xl">
            {text("CivicProof Municipal Registry")}
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-muted">
            {text("Every state, district, and urban local body below is sourced explicitly and tagged with its current verification status. Locations without verified ward data require jurisdiction verification before assignment and are never auto-assigned to a municipal ward.")}
          </p>
        </div>

        <Card>
          <CardHeader
            title={text("Coverage Summary")}
            description={text("States, districts, and municipalities available for complaint location selection.")}
          />
          <div className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-border-subtle bg-ivory p-4">
              <p className="text-xs font-medium text-slate-muted">
                {text("States")}
              </p>
              <p className="mt-1 font-heading text-2xl font-bold text-charcoal">
                {stateCount}
              </p>
            </div>
            <div className="rounded-lg border border-border-subtle bg-ivory p-4">
              <p className="text-xs font-medium text-slate-muted">
                {text("Districts")}
              </p>
              <p className="mt-1 font-heading text-2xl font-bold text-charcoal">
                {districtCount}
              </p>
            </div>
            <div className="rounded-lg border border-border-subtle bg-ivory p-4">
              <p className="text-xs font-medium text-slate-muted">
                {text("Urban Local Bodies")}
              </p>
              <p className="mt-1 font-heading text-2xl font-bold text-charcoal">
                {municipalityCount}
              </p>
            </div>
            <div className="rounded-lg border border-border-subtle bg-ivory p-4">
              <p className="text-xs font-medium text-slate-muted">
                {text("With Verified Ward Data")}
              </p>
              <p className="mt-1 font-heading text-2xl font-bold text-charcoal">
                {verifiedWardMunicipalities}
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader
            title={text("States")}
            description={text("Indian states and union territories available for complaint filing.")}
            action={<VerificationBadge status="Officially verified" />}
          />
          <div className="grid gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {INDIAN_STATES.map((state) => (
              <div
                key={state.id}
                className="rounded-lg border border-border-subtle bg-ivory p-3"
              >
                <span className="font-heading text-sm font-semibold text-charcoal">
                  {text(state.name)}
                </span>
                <span className="ml-1 text-[11px] font-medium text-forest">
                  {text(state.code)}
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader
            title={text("Urban Local Bodies")}
            description={text("Municipal corporations, councils, town municipal councils, and town panchayats with verification status.")}
          />
          <div className="space-y-2">
            {INDIAN_MUNICIPALITIES.map((municipality) => {
              const state = getStateById(municipality.stateId);
              const district = getDistrictById(municipality.districtId);
              const planningSettlement = municipalityToPlanningSettlement(
                municipality
              );
              return (
                <div
                  key={municipality.id}
                  className="flex flex-col gap-2 rounded-lg border border-border-subtle bg-ivory p-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-heading text-sm font-semibold text-charcoal">
                      {text(municipality.name)}
                    </p>
                    <p className="text-xs text-slate-muted">
                      {text(municipality.type)}{" "}
                      {state?.name && district?.name ? (
                        <>
                          · {text(state.name)} · {text(district.name)}
                        </>
                      ) : null}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      tone={
                        municipality.wardDataAvailable ? "emerald" : "warning"
                      }
                    >
                      {text(
                        municipality.wardDataAvailable
                          ? "Verified ward data"
                          : "Jurisdiction verification required"
                      )}
                    </Badge>
                    {planningSettlement ? (
                      <Badge tone="neutral" className="text-[10px]">
                        {text("Planning-area settlement")}
                      </Badge>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <CardHeader
            title={text("Jurisdiction Verification Rules")}
            description={text("How CivicProof determines whether a complaint location can be assigned to a municipal authority.")}
          />
          <div className="space-y-3">
            <div className="flex items-start gap-2 rounded-lg border border-emerald-deep/25 bg-emerald-soft p-3">
              <span className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden="true">
                {"✓"}
              </span>
              <div>
                <p className="font-semibold text-forest">
                  {text("Jurisdiction verified")}
                </p>
                <p className="mt-0.5 text-xs text-slate-muted">
                  {text("Verified ward data is available for this municipality. Complaints can be assigned to a numbered ward.")}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2 rounded-lg border border-[var(--civic-warning-border)] bg-[var(--civic-warning-bg)] p-3">
              <span className="mt-0.5 h-4 w-4 shrink-0 text-[var(--civic-warning-text)]" aria-hidden="true">
                {"!"}
              </span>
              <div>
                <p className="font-semibold text-[var(--civic-warning-text)]">
                  {text("Jurisdiction verification required")}
                </p>
                <p className="mt-0.5 text-xs text-charcoal">
                  {text("No verified ward data is available for this municipality. The location will be recorded without ward assignment and requires officer confirmation before assignment.")}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3">
              <span className="mt-0.5 h-4 w-4 shrink-0 text-amber-950" aria-hidden="true">
                {"⚠"}
              </span>
              <div>
                <p className="font-semibold text-amber-950">
                  {text("Outside verified boundary")}
                </p>
                <p className="mt-0.5 text-xs text-charcoal">
                  {text("The location falls within a wider planning area outside verified municipal limits. It is never auto-assigned to a municipal ward.")}
                </p>
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader
            title={text("Data Transparency")}
            description={text("No ward boundaries, hotspot polygons, or jurisdiction claims are inferred from coordinates. Historical references are labeled explicitly.")}
          />
          <ul className="space-y-2 text-xs text-slate-muted">
            <li>
              {text("Municipal center coordinates are map framing references only and do not represent verified ward boundaries.")}
            </li>
            <li>
              {text("Proximity clusters use complaint-supplied coordinates with a simple distance rule; they are not official hotspots.")}
            </li>
            <li>
              {text("Historical locality references are kept distinct from official ward names where available.")}
            </li>
            <li>
              {text("Locations outside verified boundaries require jurisdiction verification before assignment.")}
            </li>
          </ul>
        </Card>
      </div>
    </AppShell>
  );
}
