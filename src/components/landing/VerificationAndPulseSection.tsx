import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Eye,
  Map,
  Scale,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

export function VerificationAndPulseSection() {
  const { text } = useInterfaceLanguage();
  return (
    <section aria-labelledby="accountability-pillars-heading" className="grid gap-6 lg:grid-cols-2">
      <Card className="flex flex-col justify-between p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <Badge tone="emerald">{text("Resolution Integrity Engine")}</Badge>
            <Scale className="h-5 w-5 text-emerald-deep" aria-hidden="true" />
          </div>

          <h2
            id="accountability-pillars-heading"
            className="font-heading text-2xl font-bold text-charcoal"
          >
            {text("Evidence-based resolution verification")}
          </h2>

          <p className="text-sm leading-relaxed text-slate-muted">
            {text("Marking a complaint resolved is not the end of the record. Officers attach an after-work photograph alongside the original citizen photo, submission time, and location context when reliably available.")}
          </p>

          <div className="grid gap-3 rounded-xl border border-border-subtle bg-ivory p-4 sm:grid-cols-2">
            <div>
              <p className="font-heading text-xs font-semibold uppercase tracking-wide text-forest">
                {text("Before & After Review")}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-muted">
                {text("Citizens inspect side-by-side photographs and either confirm the repair or reopen the ticket with specific feedback.")}
              </p>
            </div>
            <div>
              <p className="font-heading text-xs font-semibold uppercase tracking-wide text-forest">
                {text("Human-Reviewed Discrepancies")}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-muted">
                {text("Missing coordinates or unclear evidence are flagged neutrally for human review—never making automated fraud accusations.")}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 border-t border-border-subtle pt-4">
          <Link
            href="/citizen"
            className="inline-flex items-center gap-2 text-sm font-semibold text-forest underline-offset-4 hover:underline"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            <span>{text("Preview citizen tracking & verification flow")}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </Card>

      <Card className="flex flex-col justify-between p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <Badge tone="lime">{text("CivicPulse Explorer")}</Badge>
            <BarChart3 className="h-5 w-5 text-emerald-deep" aria-hidden="true" />
          </div>

          <h2 className="font-heading text-2xl font-bold text-charcoal">
            {text("Public visibility across municipalities")}
          </h2>

          <p className="text-sm leading-relaxed text-slate-muted">
            {text("CivicPulse surfaces recurring infrastructure bottlenecks—stormwater drains, road stretches, waste hotspots, and streetlight outages—on an OpenStreetMap view and category trend charts.")}
          </p>

          <div className="grid gap-3 rounded-xl border border-border-subtle bg-ivory p-4 sm:grid-cols-2">
            <div>
              <p className="font-heading text-xs font-semibold uppercase tracking-wide text-forest">
                {text("OpenStreetMap Issue View")}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-muted">
                {text("Inspect reported locations across municipalities without drawing unverified or imaginary ward boundary polygons.")}
              </p>
            </div>
            <div>
              <p className="font-heading text-xs font-semibold uppercase tracking-wide text-forest">
                {text("Synthetic Demo Analytics")}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-muted">
                {text("All demonstration charts are clearly labeled as synthetic data and never presented as official municipal metrics.")}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 border-t border-border-subtle pt-4">
          <Link
            href="/pulse"
            className="inline-flex items-center gap-2 text-sm font-semibold text-forest underline-offset-4 hover:underline"
          >
            <Map className="h-4 w-4" aria-hidden="true" />
            <span>{text("Open CivicPulse (Synthetic demo)")}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </Card>
    </section>
  );
}
