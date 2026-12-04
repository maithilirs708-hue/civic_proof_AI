"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, BarChart3, FilePlus2, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ParallaxAccountabilityHero } from "@/components/landing/ParallaxAccountabilityHero";
import { AccountabilityWorkflowSection } from "@/components/landing/AccountabilityWorkflowSection";
import { RoleBenefitsSection } from "@/components/landing/RoleBenefitsSection";
import { VerificationAndPulseSection } from "@/components/landing/VerificationAndPulseSection";
import { MoodabidriContextSection } from "@/components/landing/MoodabidriContextSection";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

export default function HomePage() {
  const { text } = useInterfaceLanguage();
  return (
    <AppShell>
      <div className="space-y-16">
        <ParallaxAccountabilityHero />

        <AccountabilityWorkflowSection />

        <RoleBenefitsSection />

        <VerificationAndPulseSection />

        <MoodabidriContextSection />

        <section
          aria-labelledby="closing-cta-heading"
          className="rounded-2xl border border-border bg-surface p-6 sm:p-10"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-2">
              <h2
                id="closing-cta-heading"
                className="font-heading text-2xl font-bold text-charcoal sm:text-3xl"
              >
                {text("Explore the Moodabidri accountability workflow")}
              </h2>
              <p className="text-sm leading-relaxed text-slate-muted">
                {text("Start in the citizen reporting shell, review the officer triage workbench, or inspect the centralized Moodabidri ward and source dataset.")}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/citizen/report"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-forest px-5 text-sm font-semibold text-ivory transition-colors hover:bg-forest-hover"
              >
                <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                <span>{text("Report a problem")}</span>
              </Link>
              <Link
                href="/officer"
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-border bg-ivory px-4 text-sm font-medium text-charcoal transition-colors hover:bg-surface-muted"
              >
                <ShieldCheck className="h-4 w-4 text-emerald-deep" aria-hidden="true" />
                <span>{text("Officer workbench")}</span>
              </Link>
              <Link
                href="/pulse"
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-border bg-ivory px-4 text-sm font-medium text-charcoal transition-colors hover:bg-surface-muted"
              >
                <BarChart3 className="h-4 w-4 text-emerald-deep" aria-hidden="true" />
                <span>{text("CivicPulse")}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
