import React from "react";
import { cn } from "@/lib/cn";

export type BadgeTone =
  | "neutral"
  | "forest"
  | "emerald"
  | "lime"
  | "warning"
  | "danger"
  | "on-dark"
  | "on-dark-subtle";

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-surface-muted text-slate-muted border-border",
  forest: "bg-forest text-ivory border-forest",
  emerald: "bg-emerald-soft text-forest border-emerald-deep/20",
  lime: "bg-lime-soft text-forest border-lime-muted/40",
  warning:
    "bg-[var(--civic-warning-bg)] text-[var(--civic-warning-text)] border-[var(--civic-warning-border)]",
  danger:
    "bg-[var(--civic-danger-bg)] text-[var(--civic-danger-text)] border-[var(--civic-danger-border)]",
  "on-dark": "bg-ivory/15 text-ivory border-ivory/30",
  "on-dark-subtle": "bg-forest-hover/80 text-ivory/90 border-ivory/25",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  readonly children: React.ReactNode;
  readonly tone?: BadgeTone;
  readonly className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-medium tracking-tight",
        TONE_CLASSES[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
