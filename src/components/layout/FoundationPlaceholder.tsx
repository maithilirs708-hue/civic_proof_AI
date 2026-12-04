import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AppShell } from "./AppShell";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

export function FoundationPlaceholder({
  title,
  description,
  phaseLabel,
  plannedItems,
  showSidebar = true,
}: {
  readonly title: string;
  readonly description: string;
  readonly phaseLabel: string;
  readonly plannedItems: readonly string[];
  readonly showSidebar?: boolean;
}) {
  const { text } = useInterfaceLanguage();
  return (
    <AppShell showSidebar={showSidebar}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Badge tone="lime">{text(phaseLabel)}</Badge>
            <h1 className="mt-2 font-heading text-2xl font-bold text-charcoal sm:text-3xl">
              {text(title)}
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-muted">
              {text(description)}
            </p>
          </div>
          <Link
            href="/local-context"
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-medium text-charcoal transition-colors hover:bg-surface-muted"
          >
            <span>{text("Inspect Moodabidri data")}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <Card>
          <h2 className="font-heading text-base font-semibold text-charcoal">
            {text("Foundation shell ready")}
          </h2>
          <p className="mt-1 text-sm text-slate-muted">
            {text("This route is wired to the responsive CivicProof AI layout shell, Moodabidri configuration layer, and isolated demonstration store. Full interactive workflows are scheduled for upcoming phases:")}
          </p>
          <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm text-charcoal">
            {plannedItems.map((item) => (
              <li key={item}>{text(item)}</li>
            ))}
          </ul>
        </Card>
      </div>
    </AppShell>
  );
}
