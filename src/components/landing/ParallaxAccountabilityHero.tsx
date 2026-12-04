"use client";

import React, { useRef } from "react";
import Link from "next/link";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  FilePlus2,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { MOODABIDRI_MUNICIPALITY } from "@/data/moodabidri";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

const LEDGER_STEPS = [
  {
    step: "01",
    label: "Citizen report",
    detail: "Masthikatte Road (Ward 14 — Historical reference)",
    icon: Camera,
    status: "Submitted",
  },
  {
    step: "02",
    label: "AI triage assistance",
    detail: "Suggests Drainage & stormwater · Pending officer review",
    icon: Sparkles,
    status: "Decision support",
  },
  {
    step: "03",
    label: "Officer assignment",
    detail: "Stormwater & Drainage Operations Group inspects site",
    icon: ClipboardCheck,
    status: "In Progress",
  },
  {
    step: "04",
    label: "Resolution evidence",
    detail: "After-repair photo & timestamp logged for review",
    icon: ShieldCheck,
    status: "Resolved",
  },
  {
    step: "05",
    label: "Citizen confirmation",
    detail: "Reporter compares before/after evidence & confirms or reopens",
    icon: CheckCircle2,
    status: "Verified",
  },
] as const;

export function ParallaxAccountabilityHero() {
  const { text } = useInterfaceLanguage();
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const ledgerY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [0, 36]
  );
  const copyY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [0, -14]
  );

  return (
    <section
      ref={containerRef}
      className="relative overflow-hidden rounded-2xl border border-border bg-forest text-ivory"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(143,179,105,0.16),transparent_52%)]"
      />

      <div className="relative grid grid-cols-1 gap-8 p-5 sm:p-10 lg:grid-cols-12 lg:items-center lg:gap-10 lg:p-12">
        <motion.div
          style={{ y: copyY }}
          className="col-span-1 min-w-0 space-y-5 lg:col-span-7"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="on-dark">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {text(MOODABIDRI_MUNICIPALITY.shortName)} ·{" "}
                {text(MOODABIDRI_MUNICIPALITY.district)},{" "}
                {text(MOODABIDRI_MUNICIPALITY.state)}
              </span>
            </Badge>
            <Badge tone="on-dark-subtle">
              {text("Independent Civic Prototype")}
            </Badge>
          </div>

          <h1 className="font-heading text-3xl font-bold leading-[1.12] tracking-tight sm:text-4xl lg:text-5xl">
            {text("Report a local problem. Follow its progress. Verify the repair.")}
          </h1>

          <p className="max-w-2xl text-sm leading-relaxed text-ivory/85 sm:text-base">
            {text("CivicProof AI gives residents and municipal officers in")}{" "}
            {text(MOODABIDRI_MUNICIPALITY.name)}{" "}
            {text("a single, evidence-backed record from initial grievance submission through field action and citizen verification—without closed-door status updates.")}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/citizen/report"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-ivory px-5 text-sm font-semibold text-forest transition-colors hover:bg-surface-muted"
            >
              <FilePlus2 className="h-4 w-4" aria-hidden="true" />
              <span>{text("Report a problem")}</span>
            </Link>
            <Link
              href="/citizen"
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-ivory/30 bg-ivory/10 px-4 text-sm font-medium text-ivory transition-colors hover:bg-ivory/20"
            >
              <span>{text("Citizen portal")}</span>
            </Link>
            <Link
              href="/officer"
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-ivory/25 px-4 text-sm font-medium text-ivory/90 transition-colors hover:bg-ivory/10"
            >
              <span>{text("Officer workbench")}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <p className="text-xs text-ivory/70">
            {text("No fake statistics or unverified municipal claims. Demonstration records are clearly labeled as synthetic data.")}
          </p>
        </motion.div>

        <motion.div
          style={{ y: ledgerY }}
          className="col-span-1 min-w-0 lg:col-span-5"
        >
          <div className="rounded-xl border border-ivory/15 bg-surface p-4 text-charcoal shadow-sm sm:p-5">
            <div className="flex items-start justify-between gap-2 border-b border-border pb-3">
              <div className="min-w-0">
                <p className="font-heading text-sm font-semibold text-charcoal">
                  {text("Accountability Chain")}
                </p>
                <p className="text-xs text-slate-muted">
                  {text("Illustrative workflow (synthetic demonstration example)")}
                </p>
              </div>
              <Badge tone="neutral" className="shrink-0 whitespace-nowrap text-[11px]">
                {text("Demo Flow")}
              </Badge>
            </div>

            <ol className="mt-4 space-y-3">
              {LEDGER_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <li
                    key={item.step}
                    className="flex items-start gap-3 rounded-lg border border-border-subtle bg-ivory p-2.5"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-emerald-soft text-forest">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="font-heading text-xs font-semibold text-charcoal">
                          {item.step}. {text(item.label)}
                        </span>
                        <span className="shrink-0 text-[11px] font-medium text-emerald-deep">
                          {text(item.status)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs leading-snug text-slate-muted">
                        {text(item.detail)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
