import React from "react";
import type { VerificationStatus } from "@/types";
import { Badge, type BadgeTone } from "./Badge";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

const VERIFICATION_TONE: Record<VerificationStatus, BadgeTone> = {
  "Officially verified": "emerald",
  "Historical government reference": "lime",
  "Awaiting verification": "warning",
  "Synthetic demonstration data": "neutral",
};

export function VerificationBadge({
  status,
  className,
}: {
  readonly status: VerificationStatus;
  readonly className?: string;
}) {
  const { text } = useInterfaceLanguage();
  return (
    <Badge tone={VERIFICATION_TONE[status]} className={className}>
      {text(status)}
    </Badge>
  );
}
