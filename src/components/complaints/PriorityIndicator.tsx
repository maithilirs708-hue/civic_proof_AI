import React from "react";
import { AlertCircle } from "lucide-react";
import type { ComplaintSeverity } from "@/types";
import { cn } from "@/lib/cn";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

const SEVERITY_STYLES: Record<ComplaintSeverity, string> = {
  Low: "text-slate-muted",
  Moderate: "text-forest",
  High: "text-[var(--civic-warning-text)]",
  Urgent: "text-[var(--civic-danger-text)]",
};

export function PriorityIndicator({
  severity,
  className,
}: {
  readonly severity: ComplaintSeverity;
  readonly className?: string;
}) {
  const { text } = useInterfaceLanguage();
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-xs font-semibold",
        SEVERITY_STYLES[severity],
        className
      )}
    >
      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{text(`${severity} priority`)}</span>
    </span>
  );
}
