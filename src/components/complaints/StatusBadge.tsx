import React from "react";
import type { ComplaintStatus } from "@/types";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

const STATUS_TONE: Record<ComplaintStatus, BadgeTone> = {
  Submitted: "neutral",
  "Under Review": "warning",
  Assigned: "lime",
  "In Progress": "emerald",
  Resolved: "forest",
  Reopened: "danger",
};

export function StatusBadge({
  status,
  className,
}: {
  readonly status: ComplaintStatus;
  readonly className?: string;
}) {
  const { language, text } = useInterfaceLanguage();
  return (
    <Badge tone={STATUS_TONE[status]} className={className}>
      <span lang={language}>{text(status)}</span>
    </Badge>
  );
}
