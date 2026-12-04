import React from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";

export default function RegisterPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-xl space-y-6">
        <div>
          <Badge tone="warning">Backend Auth Pending</Badge>
          <h1 className="mt-2 font-heading text-2xl font-bold text-charcoal sm:text-3xl">
            Citizen Registration
          </h1>
          <p className="mt-1 text-sm text-slate-muted">
            Account creation will connect once backend authentication contracts
            are finalized.
          </p>
        </div>

        <Card>
          <CardHeader
            title="Registration Unavailable in Demo Mode"
            description="To protect privacy, this frontend prototype does not collect or store personal credentials."
          />
          <div className="flex items-start gap-2.5 rounded-xl border border-[var(--civic-warning-border)] bg-[var(--civic-warning-bg)] p-4 text-xs text-[var(--civic-warning-text)]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p className="leading-relaxed">
              You can test the full complaint submission and tracking workflow
              right now using the Demonstration Citizen workspace without
              creating an account.
            </p>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/citizen/report"
              className="inline-flex h-10 items-center rounded-lg bg-forest px-4 text-sm font-medium text-ivory hover:bg-forest-hover"
            >
              Report a problem (Demo)
            </Link>
            <Link
              href="/auth/sign-in"
              className="inline-flex h-10 items-center rounded-lg border border-border bg-ivory px-4 text-sm font-medium text-charcoal hover:bg-surface-muted"
            >
              Back to Workspace Access
            </Link>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
