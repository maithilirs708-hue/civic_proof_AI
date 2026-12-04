import React from "react";
import { cn } from "@/lib/cn";

export function Card({
  children,
  className,
}: {
  readonly children: React.ReactNode;
  readonly className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-xl border border-border bg-surface p-4 shadow-2xs sm:p-5",
        className
      )}
    >
      {children}
    </section>
  );
}

export function CardHeader({
  title,
  description,
  action,
  lang = "en",
}: {
  readonly title: string;
  readonly description?: string;
  readonly action?: React.ReactNode;
  readonly lang?: "en" | "kn";
}) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="font-heading text-lg font-semibold text-charcoal" lang={lang}>
          {title}
        </h2>
        {description ? (
          <p className="mt-1 text-sm text-slate-muted" lang={lang}>
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
