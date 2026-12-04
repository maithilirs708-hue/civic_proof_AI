import React from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { MOODABIDRI_MUNICIPALITY } from "@/data/moodabidri";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

export function Footer() {
  const { text } = useInterfaceLanguage();
  return (
    <footer className="mt-16 border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="space-y-3 md:col-span-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest text-ivory">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="font-heading text-base font-bold text-charcoal">
                CivicProof AI
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-muted">
              {text("Civic grievance reporting, AI-assisted triage, and evidence-based resolution verification configured for")}{" "}
              <span className="font-medium text-charcoal">
                {text(MOODABIDRI_MUNICIPALITY.urbanLocalBody)}
              </span>{" "}
              ({text(MOODABIDRI_MUNICIPALITY.taluk)} {text("Taluk")},{" "}
              {text(MOODABIDRI_MUNICIPALITY.district)} {text("District")},{" "}
              {text(MOODABIDRI_MUNICIPALITY.state)}).
            </p>
            <p className="text-[11px] leading-relaxed text-slate-muted">
              {text("Independent 24-hour engineering hackathon prototype. Not an official government portal; not endorsed by or integrated with")}{" "}
              {text(MOODABIDRI_MUNICIPALITY.shortName)} {text("systems")}.
            </p>
          </div>

          <div className="space-y-2.5 md:col-span-3">
            <h2 className="font-heading text-xs font-semibold uppercase tracking-wider text-charcoal">
              {text("Platform Workspaces")}
            </h2>
            <ul className="space-y-2 text-xs">
              <li>
                <Link
                  href="/citizen/report"
                  className="text-slate-muted hover:text-forest hover:underline"
                >
                  {text("Report a civic problem")}
                </Link>
              </li>
              <li>
                <Link
                  href="/citizen"
                  className="text-slate-muted hover:text-forest hover:underline"
                >
                  {text("Citizen portal")}
                </Link>
              </li>
              <li>
                <Link
                  href="/officer"
                  className="text-slate-muted hover:text-forest hover:underline"
                >
                  {text("Municipal officer workbench")}
                </Link>
              </li>
              <li>
                <Link
                  href="/pulse"
                  className="text-slate-muted hover:text-forest hover:underline"
                >
                  {text("CivicPulse (Synthetic demo)")}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 md:col-span-4">
            <h2 className="font-heading text-xs font-semibold uppercase tracking-wider text-charcoal">
              {text("Transparency & Contact")}
            </h2>
            <ul className="space-y-2 text-xs">
              <li>
                <Link
                  href="/local-context"
                  className="text-slate-muted hover:text-forest hover:underline"
                >
                  {text("Moodabidri data sources & verification status")}
                </Link>
              </li>
              <li>
                <Link
                  href="/auth/sign-in"
                  className="text-slate-muted hover:text-forest hover:underline"
                >
                  {text("Sign in or create an account")}
                </Link>
              </li>
              <li className="text-slate-muted">
                {text("Engineering project repository:")}{" "}
                <a
                  href="https://github.com/maithilirs708-hue/civic_proof_AI"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-forest underline-offset-4 hover:underline"
                >
                  maithilirs708-hue/civic_proof_AI
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
