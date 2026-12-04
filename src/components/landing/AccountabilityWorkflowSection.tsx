"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  Camera,
  CheckCheck,
  ClipboardList,
  ImagePlus,
  Sparkles,
} from "lucide-react";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

const WORKFLOW_STAGES = [
  {
    number: "01",
    title: "Citizen reports a problem",
    description:
      "Describe the infrastructure issue, attach a photograph, and choose a Moodabidri ward, historical locality reference, or OpenStreetMap pin.",
    note: "Outside TMC limits trigger a jurisdiction verification notice.",
    icon: Camera,
  },
  {
    number: "02",
    title: "AI assists with analysis",
    description:
      "When connected, AI suggests a service category, severity rationale, extracted details, and missing information to speed up triage.",
    note: "Assists review—never overrides municipal officer judgment.",
    icon: Sparkles,
  },
  {
    number: "03",
    title: "Municipal officer reviews and acts",
    description:
      "Officers inspect the report, confirm or adjust the service category, assign a functional service group, and post transparent status updates.",
    note: "Trackable across Submitted, Under Review, Assigned, and In Progress.",
    icon: ClipboardList,
  },
  {
    number: "04",
    title: "Resolution evidence is submitted",
    description:
      "After repair work, the officer uploads an after-work photograph, summary note, and submission timestamp for side-by-side inspection.",
    note: "Any location or metadata gaps are surfaced for human review.",
    icon: ImagePlus,
  },
  {
    number: "05",
    title: "Citizen verifies the outcome",
    description:
      "The original reporter compares before-and-after evidence and either confirms the repair or reopens the complaint with feedback.",
    note: "Closes the loop on public infrastructure accountability.",
    icon: CheckCheck,
  },
] as const;

export function AccountabilityWorkflowSection() {
  const { text } = useInterfaceLanguage();
  const prefersReducedMotion = useReducedMotion();

  return (
    <section aria-labelledby="how-it-works-heading" className="space-y-6">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-deep">
          {text("How CivicProof AI works")}
        </p>
        <h2
          id="how-it-works-heading"
          className="mt-1 font-heading text-2xl font-bold text-charcoal sm:text-3xl"
        >
          {text("Five documented steps from report to verified repair")}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-muted">
          {text("Every stage creates an auditable record shared between citizens and municipal staff, replacing opaque ticket closures with visible proof.")}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        {WORKFLOW_STAGES.map((stage, index) => {
          const Icon = stage.icon;
          return (
            <motion.article
              key={stage.number}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              whileInView={prefersReducedMotion ? {} : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.35,
                delay: prefersReducedMotion ? 0 : index * 0.05,
              }}
              className="flex flex-col justify-between rounded-xl border border-border bg-surface p-5"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-soft text-forest">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-heading text-xs font-bold text-slate-muted">
                    {text(`STEP ${stage.number}`)}
                  </span>
                </div>
                <h3 className="mt-4 font-heading text-base font-semibold text-charcoal">
                  {text(stage.title)}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-muted">
                  {text(stage.description)}
                </p>
              </div>
              <p className="mt-4 border-t border-border-subtle pt-3 text-[11px] font-medium text-forest">
                {text(stage.note)}
              </p>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
