import React from "react";
import { formatDateTime } from "@/lib/formatters";
import type { TimelineEvent } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { StatusBadge } from "./StatusBadge";

export function Timeline({
  events,
}: {
  readonly events: readonly TimelineEvent[];
}) {
  if (events.length === 0) {
    return (
      <p className="text-sm text-slate-muted">
        No status updates recorded yet.
      </p>
    );
  }

  return (
    <ol className="space-y-4">
      {events.map((event, index) => (
        <li key={event.id} className="relative flex gap-3">
          <div className="flex flex-col items-center">
            <span className="mt-1.5 h-2.5 w-2.5 rounded-full bg-emerald-deep" />
            {index < events.length - 1 ? (
              <span className="mt-1 h-full w-px bg-border" />
            ) : null}
          </div>
          <div className="flex-1 rounded-lg border border-border-subtle bg-ivory p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={event.status} />
                <span className="text-xs font-medium text-charcoal">
                  {event.actorLabel} ({event.actorRole})
                </span>
                {event.actorIdentityStatus !== "Verified" ? (
                  <Badge tone="warning">Identity unverified</Badge>
                ) : null}
              </div>
              <time
                dateTime={event.timestamp}
                className="text-xs text-slate-muted"
              >
                {formatDateTime(event.timestamp)}
              </time>
            </div>
            <p className="mt-2 text-sm text-charcoal">{event.summary}</p>
            {event.previousStatus ? (
              <p className="mt-1 text-xs text-slate-muted">
                Status changed: {event.previousStatus} → {event.status}
              </p>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
