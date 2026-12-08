import React from "react";
import Link from "next/link";
import { ArrowRight, Camera, MapPin, ShieldAlert } from "lucide-react";
import {
  JURISDICTION_VERIFICATION_WARNING,
} from "@/lib/jurisdiction";
import { getCategoryById } from "@/data/service-categories";
import { formatShortDate } from "@/lib/formatters";
import { isJurisdictionVerified } from "@/lib/jurisdiction";
import type { AIAnalysisResult, Complaint } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { AIAnalysisStatusBadge } from "./AIAnalysisStatusBadge";
import { StatusBadge } from "./StatusBadge";
import { PriorityIndicator } from "./PriorityIndicator";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

export function ComplaintCard({
  complaint,
  analysis,
  hrefBase = "/complaints",
}: {
  readonly complaint: Complaint;
  readonly analysis?: AIAnalysisResult;
  readonly hrefBase?: string;
}) {
  const { language, text } = useInterfaceLanguage();
  const category = getCategoryById(complaint.categoryId);
  const needsJurisdictionCheck =
    !isJurisdictionVerified(complaint.location.jurisdictionStatus);

  return (
    <article className="flex flex-col justify-between rounded-xl border border-border bg-surface p-5 shadow-2xs transition-colors hover:border-emerald-deep/40">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-heading text-xs font-semibold text-forest">
              {complaint.referenceNumber}
            </span>
            {complaint.isSyntheticDemo ? (
              <Badge tone="neutral" className="text-[11px]">
                {text("Synthetic demo")}
              </Badge>
            ) : (
              <Badge tone="emerald" className="text-[11px]">
                {text("Real complaint")}
              </Badge>
            )}
          </div>
          <StatusBadge status={complaint.status} />
        </div>

        <div>
          <h3 className="font-heading text-base font-semibold text-charcoal">
            <Link
              href={`${hrefBase}/${complaint.id}`}
              className="hover:text-forest hover:underline"
            >
              {complaint.title}
            </Link>
          </h3>
          <p className="mt-1 line-clamp-2 text-sm text-slate-muted">
            {complaint.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-muted">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-emerald-deep" aria-hidden="true" />
            <span>{text(complaint.location.localityDisplayLabel)}</span>
          </span>
          {category ? (
            <span className="font-medium text-charcoal">{text(category.name)}</span>
          ) : null}
          {complaint.photoUrls.length > 0 ? (
            <span className="inline-flex items-center gap-1">
              <Camera className="h-3.5 w-3.5 text-emerald-deep" aria-hidden="true" />
              <span>
                {text(`${complaint.photoUrls.length} photo${complaint.photoUrls.length > 1 ? "s" : ""}`)}
              </span>
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <AIAnalysisStatusBadge
            status={analysis?.analysisStatus ?? "Pending"}
          />
          {analysis ? (
            <>
              <Badge tone="neutral">
                {text(`Suggested category: ${analysis.suggestedCategoryId
                  ? getCategoryById(analysis.suggestedCategoryId)?.name ??
                    "Not available"
                  : "Not available"}`)}
              </Badge>
              {analysis.suggestedSeverity ? (
                <Badge tone="neutral">
                  {text(`Suggested severity: ${analysis.suggestedSeverity}`)}
                </Badge>
              ) : null}
              {analysis.officerCategoryOverrideId ? (
                <Badge tone="emerald">
                  {text(`Officer-reviewed category: ${getCategoryById(analysis.officerCategoryOverrideId)?.name ??
                    "Not available"}`)}
                </Badge>
              ) : null}
            </>
          ) : null}
        </div>

        {needsJurisdictionCheck ? (
          <div className="flex items-center gap-2 rounded-lg border border-[var(--civic-warning-border)] bg-[var(--civic-warning-bg)] px-3 py-2 text-xs font-medium text-[var(--civic-warning-text)]">
            <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{text(JURISDICTION_VERIFICATION_WARNING)}</span>
          </div>
        ) : null}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3">
        <div className="flex flex-wrap items-center gap-3">
          <PriorityIndicator severity={complaint.severity} />
          <Badge tone="neutral">
            {text(`Officer priority: ${complaint.officerPriority ?? "Unassigned"}`)}
          </Badge>
          <span className="text-xs text-slate-muted">
            {formatShortDate(complaint.submittedAt, language)}
          </span>
        </div>

        <Link
          href={`${hrefBase}/${complaint.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest underline-offset-4 hover:underline"
        >
          <span>{text("View tracking")}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
