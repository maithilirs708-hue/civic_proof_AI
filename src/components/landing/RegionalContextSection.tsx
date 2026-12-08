import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Database, Info } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";
import { VerificationBadge } from "@/components/ui/VerificationBadge";
import { INDIAN_STATES } from "@/data/india-locations";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

const STATE_COUNT = INDIAN_STATES.length;

export function RegionalContextSection() {
  const { text } = useInterfaceLanguage();
  return (
    <section aria-labelledby="regional-context-heading" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-deep">
            {text("Statewide coverage & data transparency")}
          </p>
          <h2
            id="regional-context-heading"
            className="mt-1 font-heading text-2xl font-bold text-charcoal sm:text-3xl"
          >
            {text("Regional coverage:")}{" "}
            <span className="font-medium text-charcoal">
              {text(`${STATE_COUNT} Indian states and union territories`)}
            </span>
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-muted">
            {text("CivicProof AI supports municipal grievance reporting across Indian states. Citizens select their state, district, and urban local body when filing a complaint. No ward boundaries are inferred without verified ward data.")}
          </p>
        </div>
        <Link
          href="/local-context"
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-medium text-charcoal transition-colors hover:bg-surface-muted"
        >
          <Database className="h-4 w-4 text-emerald-deep" aria-hidden="true" />
          <span>{text("View municipal registry")}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-heading text-base font-semibold text-charcoal">
              {text("State and district selection")}
            </h3>
            <VerificationBadge status="Officially verified" />
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-muted">
            {text("Choose your state and district from the municipal registry. District and urban local body options update dynamically based on your selection.")}
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-heading text-base font-semibold text-charcoal">
              {text("Jurisdiction verification safeguard")}
            </h3>
            <Badge tone="warning">{text("Jurisdiction Check")}</Badge>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-muted">
            {text("Locations without verified ward data are marked")}{" "}
            <span className="font-medium text-charcoal">
              {text("Jurisdiction verification required.")}
            </span>{" "}
            {text("and are never auto-assigned to a municipal ward. Officers must confirm jurisdiction before assigning a complaint.")}
          </p>
        </Card>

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
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 mt-4">
            {[
              { name: "Roads and footpaths", group: "Roadway & Footpath Maintenance Group" },
              { name: "Drainage and stormwater", group: "Stormwater & Drainage Operations Group" },
              { name: "Solid waste management", group: "Solid Waste Collection & Sanitation Group" },
              { name: "Water supply", group: "Water Distribution Maintenance Group" },
              { name: "Street lighting", group: "Public Street Lighting Group" },
              { name: "Public sanitation", group: "Public Sanitation & Hygiene Group" },
              { name: "Parks and public spaces", group: "Parks & Public Grounds Group" },
              { name: "Other civic issues", group: "Civic Issues Review & Routing Group" },
            ].map((category) => (
              <div
                key={category.name}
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
                  {text(category.group)}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </section>
  );
}
