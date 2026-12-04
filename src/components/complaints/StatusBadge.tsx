import React from "react";
import type { ComplaintStatus } from "@/types";
import { Badge, type BadgeTone } from "@/components/ui/Badge";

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
  return (
    <Badge tone={STATUS_TONE[status]} className={className}>
      {status}
    </Badge>
  );
}
