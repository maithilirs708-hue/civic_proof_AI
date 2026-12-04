import React from "react";
import type { AIAnalysisStatus } from "@/types";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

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
  const { text } = useInterfaceLanguage();
  return <Badge tone={STATUS_TONE[status]}>{text(`AI analysis: ${status}`)}</Badge>;
}
