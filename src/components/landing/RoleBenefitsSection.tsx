import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldCheck, Users } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

const CITIZEN_BENEFITS = [
  "Submit structured issues with photo previews, category tags, and map pins.",
  "Select numbered wards (Ward 1–23) or historical locality references without guesswork.",
  "Follow clear status history from Submitted through Under Review, Assigned, In Progress, and Resolved.",
  "Inspect before-and-after repair photos and confirm or reopen unresolved work.",
] as const;

const OFFICER_BENEFITS = [
  "Triage an organized queue filterable by category, ward number, historical locality, and status.",
  "Review AI category and priority suggestions with missing-info prompts—while keeping final judgment with officers.",
  "Route issues using clear functional service groups and configurable demonstration SLA targets.",
  "Submit timestamped resolution evidence directly from the workbench for transparent closure.",
] as const;

export function RoleBenefitsSection() {
  const { text } = useInterfaceLanguage();
  return (
    <section aria-labelledby="role-benefits-heading" className="space-y-6">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-deep">
          {text("Designed for both sides of public service")}
        </p>
        <h2
          id="role-benefits-heading"
          className="mt-1 font-heading text-2xl font-bold text-charcoal sm:text-3xl"
        >
          {text("Clear tools for residents and municipal officers")}
        </h2>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="flex flex-col justify-between p-6">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-soft text-forest">
                <Users className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-heading text-lg font-semibold text-charcoal">
                  {text("For Citizens")}
                </h3>
                <p className="text-xs text-slate-muted">
                  {text("Simple reporting and verifiable follow-through")}
                </p>
              </div>
            </div>

            <ul className="mt-5 space-y-3">
              {CITIZEN_BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-start gap-2.5 text-sm">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-deep"
                    aria-hidden="true"
                  />
                  <span className="text-charcoal">{text(benefit)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 flex flex-wrap gap-3 border-t border-border-subtle pt-4">
            <Link
              href="/citizen/report"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-forest px-4 text-sm font-medium text-ivory transition-colors hover:bg-forest-hover"
            >
              <span>{text("Report a problem")}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/citizen"
              className="inline-flex h-10 items-center rounded-lg border border-border bg-surface px-4 text-sm font-medium text-charcoal transition-colors hover:bg-surface-muted"
            >
              <span>{text("Open Citizen Portal")}</span>
            </Link>
          </div>
        </Card>

        <Card className="flex flex-col justify-between p-6">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-lime-soft text-forest">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-heading text-lg font-semibold text-charcoal">
                  {text("For Municipal Officers")}
                </h3>
                <p className="text-xs text-slate-muted">
                  {text("Practical triage, service routing, and evidence logging")}
                </p>
              </div>
            </div>

            <ul className="mt-5 space-y-3">
              {OFFICER_BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-start gap-2.5 text-sm">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-deep"
                    aria-hidden="true"
                  />
                  <span className="text-charcoal">{text(benefit)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 flex flex-wrap gap-3 border-t border-border-subtle pt-4">
            <Link
              href="/officer"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-deep px-4 text-sm font-medium text-ivory transition-colors hover:bg-forest"
            >
              <span>{text("Open Officer Workbench")}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/auth/sign-in"
              className="inline-flex h-10 items-center rounded-lg border border-border bg-surface px-4 text-sm font-medium text-charcoal transition-colors hover:bg-surface-muted"
            >
              <span>{text("Demo role sign-in")}</span>
            </Link>
          </div>
        </Card>
      </div>
    </section>
  );
}
