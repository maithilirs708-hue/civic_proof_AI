import React from "react";
import type { AIAnalysisStatus } from "@/types";
import { Badge, type BadgeTone } from "@/components/ui/Badge";

const STATUS_TONE: Record<AIAnalysisStatus, BadgeTone> = {
  Pending: "neutral",
  Completed: "emerald",
  Failed: "danger",
  "Requires Review": "warning",
};

export function AIAnalysisStatusBadge({
  status,
}: {
  readonly status: AIAnalysisStatus;
}) {
  return <Badge tone={STATUS_TONE[status]}>AI analysis: {status}</Badge>;
}
