import React from "react";
import { AlertTriangle, Inbox, Loader2 } from "lucide-react";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

export function LoadingState({
  label = "Loading workspace...",
}: {
  readonly label?: string;
}) {
  const { text } = useInterfaceLanguage();
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center rounded-xl border border-border bg-surface p-10 text-center"
    >
      <Loader2
        className="h-6 w-6 animate-spin text-emerald-deep"
        aria-hidden="true"
      />
      <p className="mt-3 text-sm font-medium text-charcoal">{text(label)}</p>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  readonly title: string;
  readonly description: string;
  readonly action?: React.ReactNode;
}) {
  const { text } = useInterfaceLanguage();
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface p-10 text-center">
      <Inbox className="h-7 w-7 text-slate-muted" aria-hidden="true" />
      <h3 className="mt-3 font-heading text-base font-semibold text-charcoal">
        {text(title)}
      </h3>
      <p className="mt-1 max-w-md text-sm text-slate-muted">{text(description)}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function ErrorState({
  title = "Unable to load data",
  description,
  action,
}: {
  readonly title?: string;
  readonly description: string;
  readonly action?: React.ReactNode;
}) {
  const { text } = useInterfaceLanguage();
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-xl border border-[var(--civic-danger-border)] bg-[var(--civic-danger-bg)] p-8 text-center"
    >
      <AlertTriangle
        className="h-6 w-6 text-[var(--civic-danger-text)]"
        aria-hidden="true"
      />
      <h3 className="mt-3 font-heading text-base font-semibold text-[var(--civic-danger-text)]">
        {text(title)}
      </h3>
      <p className="mt-1 max-w-md text-sm text-charcoal">{text(description)}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
