"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  ShieldAlert,
} from "lucide-react";
import {
  CIVIC_SERVICE_CATEGORIES,
  getCategoryById,
} from "@/data/service-categories";
import { validateComplaintForm, type ComplaintFormErrors } from "@/lib/validation";
import { isJurisdictionVerified } from "@/lib/jurisdiction";
import { useDemoStore } from "@/services/demoStore";
import { uploadImage } from "@/services/apiUpload";
import { apiClient } from "@/services/apiClient";
import type { Complaint, ComplaintLocation, ComplaintSeverity } from "@/types";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { ErrorState } from "@/components/ui/States";
import {
  ImageUpload,
  type UploadedPhotoItem,
} from "@/components/complaints/ImageUpload";
import {
  LocationSelector,
  buildComplaintLocation,
} from "@/components/complaints/LocationSelector";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

const INITIAL_LOCATION: ComplaintLocation = buildComplaintLocation({
  planningAreaSettlementId: null,
  wardNumber: null,
  localityReferenceId: null,
  landmarkOrAddress: "",
  address: null,
  coordinates: null,
  outsideManualFlag: false,
  stateId: null,
  districtId: null,
  municipalityId: null,
});

const SEVERITY_OPTIONS: readonly ComplaintSeverity[] = [
  "Low",
  "Moderate",
  "High",
  "Urgent",
];

export default function CitizenReportPage() {
  const { createComplaint } = useDemoStore();
  const { language, t, text } = useInterfaceLanguage();
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [severity, setSeverity] = useState<ComplaintSeverity>("Moderate");
  const [photos, setPhotos] = useState<readonly UploadedPhotoItem[]>([]);
  const [photoUrls, setPhotoUrls] = useState<readonly string[]>([]);
  const [photoBackendUrls, setPhotoBackendUrls] = useState<Map<string, string>>(new Map());
  const [photoAnalysisResults, setPhotoAnalysisResults] = useState<Map<string, {
    provider: string | null;
    model: string | null;
    detectedIssue: string | null;
    suggestedCategoryId: string | null;
    suggestedCategoryName: string | null;
    visibleDamageDescription: string | null;
    suggestedSeverity: string | null;
    publicSafetyRisks: string | null;
    recommendedServiceGroup: string | null;
    confidence: number | null;
    uncertainty: string | null;
    evidenceSummary: string;
  }>>(new Map());
  const [isAutoAnalyzing, setIsAutoAnalyzing] = useState(false);
  const [analysisTimingMs, setAnalysisTimingMs] = useState<{
    upload: number;
    inference: number;
    total: number;
  } | null>(null);
  const [failedAnalysisPhotos, setFailedAnalysisPhotos] = useState<Set<string>>(new Set());
  const [location, setLocation] = useState<ComplaintLocation>(INITIAL_LOCATION);

  const [errors, setErrors] = useState<ComplaintFormErrors>({});
  const [coordinatesInvalid, setCoordinatesInvalid] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [aiAnalysisError, setAiAnalysisError] = useState<string | null>(null);
  const [aiSuggestions, setAiSuggestions] = useState<{
    provider: string | null;
    model: string | null;
    detectedIssue: string | null;
    suggestedCategoryId: string | null;
    suggestedCategoryName: string | null;
    visibleDamageDescription: string | null;
    suggestedSeverity: ComplaintSeverity | null;
    publicSafetyRisks: string | null;
    recommendedServiceGroup: string | null;
    confidence: number | null;
    uncertainty: string | null;
    evidenceSummary: string;
  } | null>(null);
  const [submittedComplaint, setSubmittedComplaint] =
    useState<Complaint | null>(null);

  const selectedCategory = getCategoryById(categoryId);

  const processingRef = useRef<Set<string>>(new Set());
  const analyzingRef = useRef(false);
  const photoBackendUrlsRef = useRef<Map<string, string>>(new Map());
  const analysisInFlightRef = useRef<Set<string>>(new Set());
  const severityUserSetRef = useRef(false);
  const [descriptionUserSet, setDescriptionUserSet] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const pendingPhotos = photos.filter(
      (photo) =>
        !photoBackendUrlsRef.current.has(photo.id) &&
        !processingRef.current.has(photo.id) &&
        !analysisInFlightRef.current.has(photo.id)
    );

    if (pendingPhotos.length === 0) {
      if (analyzingRef.current) {
        analyzingRef.current = false;
        setIsAutoAnalyzing(false);
      }
      return;
    }

    analyzingRef.current = true;
    setIsAutoAnalyzing(true);

    (async () => {
      try {
        const uploaded: { photoId: string; url: string; fileName: string }[] = [];
        for (const photo of pendingPhotos) {
          if (cancelled) return;
          processingRef.current.add(photo.id);
          const blob = await (await fetch(photo.dataUrl)).blob();
          const file = new File([blob], photo.name, { type: blob.type || "image/jpeg" });
          const url = await uploadImage(file);
          const fileName = url.split("/").pop() ?? "";
          uploaded.push({ photoId: photo.id, url, fileName });
          setPhotoUrls((prev) => [...prev, url]);
          photoBackendUrlsRef.current.set(photo.id, url);
          setPhotoBackendUrls((prev) => new Map(prev).set(photo.id, url));
        }

        for (const item of uploaded) {
          if (cancelled) return;
          try {
            analysisInFlightRef.current.add(item.photoId);
            const result = await apiClient.analyzeImage(item.fileName);
            if (result.analysisUnavailable) {
              if (!cancelled) {
                setAiAnalysisError(
                  result.message ??
                    "AI image analysis is currently unavailable. Please select the complaint category and urgency manually."
                );
                setAiSuggestions(null);
              }
              setFailedAnalysisPhotos((prev) => {
                const next = new Set(prev);
                next.add(item.photoId);
                return next;
              });
              processingRef.current.delete(item.photoId);
              continue;
            }
            setPhotoAnalysisResults((prev) =>
              new Map(prev).set(item.photoId, {
                provider: result.provider,
                model: result.model,
                detectedIssue: result.detectedIssue,
                suggestedCategoryId: result.suggestedCategoryId,
                suggestedCategoryName: result.suggestedCategoryName,
                visibleDamageDescription: result.visibleDamageDescription,
                suggestedSeverity: result.suggestedSeverity,
                publicSafetyRisks: result.publicSafetyRisks,
                recommendedServiceGroup: result.recommendedServiceGroup,
                confidence: result.confidence,
                uncertainty: result.uncertainty,
                evidenceSummary: result.evidenceSummary,
              })
            );
            if (!cancelled && categoryId === "") {
              const first = result.suggestedCategoryId;
              const sev = result.suggestedSeverity;
              if (first) setCategoryId(first);
              if (sev && !severityUserSetRef.current) {
                setSeverity(sev as ComplaintSeverity);
              }
              setAiSuggestions({
                provider: result.provider,
                model: result.model,
                detectedIssue: result.detectedIssue,
                suggestedCategoryId: result.suggestedCategoryId,
                suggestedCategoryName: result.suggestedCategoryName,
                visibleDamageDescription: result.visibleDamageDescription,
                suggestedSeverity: (sev ?? null) as ComplaintSeverity | null,
                publicSafetyRisks: result.publicSafetyRisks,
                recommendedServiceGroup: result.recommendedServiceGroup,
                confidence: result.confidence,
                uncertainty: result.uncertainty,
                evidenceSummary: result.evidenceSummary,
              });
              if (result.timingMs) setAnalysisTimingMs(result.timingMs);
            }
          } catch {
            if (!cancelled) {
              setAiAnalysisError(
                "AI image analysis is currently unavailable. Please select the complaint category and urgency manually."
              );
              setAiSuggestions(null);
              setFailedAnalysisPhotos((prev) => {
                const next = new Set(prev);
                next.add(item.photoId);
                return next;
              });
            }
          } finally {
            processingRef.current.delete(item.photoId);
            analysisInFlightRef.current.delete(item.photoId);
          }
        }
      } finally {
        if (!cancelled) {
          analyzingRef.current = false;
          setIsAutoAnalyzing(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photos]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);
    setAiAnalysisError(null);

    if (coordinatesInvalid) {
      document.getElementById("location-latitude")?.focus();
      return;
    }

    const validationErrors = validateComplaintForm(
      {
        title,
        description,
        categoryId,
        severity,
        landmarkOrAddress: location.landmarkOrAddress,
      },
      location,
      language
    );

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      window.requestAnimationFrame(() => errorSummaryRef.current?.focus());
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 250));

      if (photos.length > 0 && photoUrls.length === 0) {
        const backendUrls: string[] = [];
        for (const photo of photos) {
          const existing = photoBackendUrls.get(photo.id);
          if (existing) {
            backendUrls.push(existing);
          } else {
            const blob = await (await fetch(photo.dataUrl)).blob();
            const url = await uploadImage(
              new File([blob], photo.name, { type: blob.type || "image/jpeg" })
            );
            backendUrls.push(url);
            const fileName = url.split("/").pop() ?? "";
            setPhotoBackendUrls((prev) => new Map(prev).set(photo.id, url));
            setPhotoUrls((prev) => [...prev, url]);
            try {
              const result = await apiClient.analyzeImage(fileName);
              if (!result.analysisUnavailable) {
                setPhotoAnalysisResults((prev) =>
                  new Map(prev).set(photo.id, {
                    provider: result.provider,
                    model: result.model,
                    detectedIssue: result.detectedIssue,
                    suggestedCategoryId: result.suggestedCategoryId,
                    suggestedCategoryName: result.suggestedCategoryName,
                    visibleDamageDescription: result.visibleDamageDescription,
                    suggestedSeverity: result.suggestedSeverity,
                    publicSafetyRisks: result.publicSafetyRisks,
                    recommendedServiceGroup: result.recommendedServiceGroup,
                    confidence: result.confidence,
                    uncertainty: result.uncertainty,
                    evidenceSummary: result.evidenceSummary,
                  })
                );
                if (categoryId === "") {
                  if (result.suggestedCategoryId) setCategoryId(result.suggestedCategoryId);
                  if (result.suggestedSeverity && !severityUserSetRef.current) {
                    setSeverity(result.suggestedSeverity as ComplaintSeverity);
                  }
                  setAiSuggestions({
                    provider: result.provider,
                    model: result.model,
                    detectedIssue: result.detectedIssue,
                    suggestedCategoryId: result.suggestedCategoryId,
                    suggestedCategoryName: result.suggestedCategoryName,
                    visibleDamageDescription: result.visibleDamageDescription,
                    suggestedSeverity: (result.suggestedSeverity ?? null) as ComplaintSeverity | null,
                    publicSafetyRisks: result.publicSafetyRisks,
                    recommendedServiceGroup: result.recommendedServiceGroup,
                    confidence: result.confidence,
                    uncertainty: result.uncertainty,
                    evidenceSummary: result.evidenceSummary,
                  });
                  if (result.timingMs) setAnalysisTimingMs(result.timingMs);
                }
              } else {
                setAiAnalysisError(
                  result.message ??
                    "AI image analysis is currently unavailable. Please select the complaint category and urgency manually."
                );
              }
            } catch {
              setAiAnalysisError(
                "AI image analysis is currently unavailable. Please select the complaint category and urgency manually."
              );
            }
          }
        }
        setPhotoUrls(backendUrls);
      }

      let bestAnalysis: {
        provider: string | null;
        model: string | null;
        detectedIssue: string | null;
        suggestedCategoryId: string | null;
        suggestedCategoryName: string | null;
        visibleDamageDescription: string | null;
        suggestedSeverity: string | null;
        publicSafetyRisks: string | null;
        recommendedServiceGroup: string | null;
        confidence: number | null;
        uncertainty: string | null;
        evidenceSummary: string;
      } | null = null;

      for (const [, result] of photoAnalysisResults) {
        bestAnalysis = {
          provider: result.provider,
          model: result.model,
          detectedIssue: result.detectedIssue,
          suggestedCategoryId: result.suggestedCategoryId,
          suggestedCategoryName: result.suggestedCategoryName,
          visibleDamageDescription: result.visibleDamageDescription,
          suggestedSeverity: result.suggestedSeverity,
          publicSafetyRisks: result.publicSafetyRisks,
          recommendedServiceGroup: result.recommendedServiceGroup,
          confidence: result.confidence,
          uncertainty: result.uncertainty,
          evidenceSummary: result.evidenceSummary,
        };
        break;
      }

      if (bestAnalysis) {
        setAiSuggestions({
          provider: bestAnalysis.provider,
          model: bestAnalysis.model,
          detectedIssue: bestAnalysis.detectedIssue,
          suggestedCategoryId: bestAnalysis.suggestedCategoryId,
          suggestedCategoryName: bestAnalysis.suggestedCategoryName,
          visibleDamageDescription: bestAnalysis.visibleDamageDescription,
          suggestedSeverity: (bestAnalysis.suggestedSeverity ?? null) as ComplaintSeverity | null,
          publicSafetyRisks: bestAnalysis.publicSafetyRisks,
          recommendedServiceGroup: bestAnalysis.recommendedServiceGroup,
          confidence: bestAnalysis.confidence,
          uncertainty: bestAnalysis.uncertainty,
          evidenceSummary: bestAnalysis.evidenceSummary,
        });
      }

      const created = await createComplaint({
        title,
        description,
        categoryId,
        severity,
        location,
        photoUrls,
        photoAlts: photos.map((p) => `Citizen upload: ${p.name}`),
        reporterLabel: "Demo Citizen",
      });
      setSubmittedComplaint(created);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Unable to save your report to the CivicProof API. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStartAnother = () => {
    setTitle("");
    setDescription("");
    setCategoryId("");
    setSeverity("Moderate");
    setPhotos([]);
    setPhotoUrls([]);
    setPhotoBackendUrls(new Map());
    photoBackendUrlsRef.current.clear();
    setPhotoAnalysisResults(new Map());
    setLocation(INITIAL_LOCATION);
    setCoordinatesInvalid(false);
    setErrors({});
    setSubmitError(null);
    setAiAnalysisError(null);
    setAiSuggestions(null);
    severityUserSetRef.current = false;
    setDescriptionUserSet(false);
    setAnalysisTimingMs(null);
    setSubmittedComplaint(null);
  };

  const retryAnalysis = async (photoId: string) => {
    const photo = photos.find((p) => p.id === photoId);
    if (!photo) return;
    if (analysisInFlightRef.current.has(photoId)) return;

    setFailedAnalysisPhotos((prev) => {
      const next = new Set(prev);
      next.delete(photoId);
      return next;
    });
    setAiAnalysisError(null);

    const fileName = photoBackendUrlsRef.current.get(photoId)?.split("/").pop() ?? "";
    if (!fileName) return;

    analysisInFlightRef.current.add(photoId);
    try {
      const result = await apiClient.analyzeImage(fileName);
      if (result.analysisUnavailable) {
        setAiAnalysisError(
          result.message ??
            "AI image analysis is currently unavailable. Please select the complaint category and urgency manually."
        );
        setFailedAnalysisPhotos((prev) => {
          const next = new Set(prev);
          next.add(photoId);
          return next;
        });
        return;
      }
      setPhotoAnalysisResults((prev) => new Map(prev).set(photoId, result));
      if (categoryId === "") {
        if (result.suggestedCategoryId) setCategoryId(result.suggestedCategoryId);
        if (result.suggestedSeverity && !severityUserSetRef.current) {
          setSeverity(result.suggestedSeverity as ComplaintSeverity);
        }
        setAiSuggestions({
          provider: result.provider,
          model: result.model,
          detectedIssue: result.detectedIssue,
          suggestedCategoryId: result.suggestedCategoryId,
          suggestedCategoryName: result.suggestedCategoryName,
          visibleDamageDescription: result.visibleDamageDescription,
          suggestedSeverity: (result.suggestedSeverity ?? null) as ComplaintSeverity | null,
          publicSafetyRisks: result.publicSafetyRisks,
          recommendedServiceGroup: result.recommendedServiceGroup,
          confidence: result.confidence,
          uncertainty: result.uncertainty,
          evidenceSummary: result.evidenceSummary,
        });
        if (result.timingMs) setAnalysisTimingMs(result.timingMs);
      }
    } catch {
      setAiAnalysisError(
        "AI image analysis is currently unavailable. Please select the complaint category and urgency manually."
      );
      setFailedAnalysisPhotos((prev) => {
        const next = new Set(prev);
        next.add(photoId);
        return next;
      });
    } finally {
      analysisInFlightRef.current.delete(photoId);
    }
  };

  return (
    <AppShell showSidebar>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="lime">{text("Complaint submitted")}</Badge>
              {submittedComplaint?.isSyntheticDemo ? (
                <Badge tone="neutral">{text("Synthetic demo record")}</Badge>
              ) : null}
            </div>
            <h1 className="mt-2 font-heading text-2xl font-bold text-charcoal sm:text-3xl">
              <span lang={language}>{t("report.title")}</span>
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-muted">
              <span lang={language}>{t("report.intro")}</span>
            </p>
          </div>

          <Link
            href="/citizen"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 text-xs font-medium text-charcoal hover:bg-surface-muted"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span lang={language}>{t("report.back")}</span>
          </Link>
        </div>

        {language === "kn" ? (
          <p
            role="note"
            className="rounded-lg border border-border bg-surface px-3 py-2 text-xs text-slate-muted"
          >
            <span lang="kn">{t("report.scope")}</span>
          </p>
        ) : null}

        {submittedComplaint ? (
          <Card className="border-emerald-deep/30 bg-surface p-6 sm:p-8">
            <div role="status" aria-live="polite" className="space-y-4">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-soft text-forest">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <Badge tone="neutral">{text("Synthetic demo reference ID")}</Badge>
                  <h2 className="mt-2 font-heading text-xl font-bold text-charcoal">
                    <span lang={language}>{t("report.success")}</span>{" "}
                    <span lang="en">{submittedComplaint.referenceNumber}</span>
                  </h2>
                  <p className="mt-1 text-sm text-slate-muted">
                    <span lang={language}>{t("report.saved")}</span>
                  </p>
                </div>
              </div>

              <dl className="grid gap-3 rounded-xl border border-border-subtle bg-ivory p-4 text-xs sm:grid-cols-3">
                <div>
                  <dt className="font-medium text-slate-muted" lang={language}>
                    {t("report.resultTitle")}
                  </dt>
                  <dd className="mt-0.5 font-semibold text-charcoal">
                    <span lang="en">{submittedComplaint.title}</span>
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-muted" lang={language}>
                    {t("report.resultLocation")}
                  </dt>
                  <dd className="mt-0.5 font-semibold text-charcoal" lang={language}>
                    {text(submittedComplaint.location.localityDisplayLabel)}
                    {submittedComplaint.location.address &&
                    submittedComplaint.location.address !==
                      submittedComplaint.location.localityDisplayLabel ? (
                      <span className="mt-0.5 block font-normal text-slate-muted">
                        {submittedComplaint.location.address}
                      </span>
                    ) : null}
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-muted" lang={language}>
                    {t("report.resultJurisdiction")}
                  </dt>
                  <dd className="mt-0.5 font-semibold text-charcoal" lang={language}>
                    {text(submittedComplaint.location.jurisdictionStatus)}
                  </dd>
                </div>
              </dl>

              {!isJurisdictionVerified(submittedComplaint.location.jurisdictionStatus) ? (
                <div className="flex items-center gap-2 rounded-lg border border-[var(--civic-warning-border)] bg-[var(--civic-warning-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--civic-warning-text)]">
                  <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span lang={language}>{text(submittedComplaint.location.jurisdictionMessage)}</span>
                </div>
              ) : null}

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href={`/complaints/${submittedComplaint.id}`}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-forest px-4 text-sm font-semibold text-ivory transition-colors hover:bg-forest-hover"
                >
                  <span lang={language}>{t("report.track")}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/citizen"
                  className="inline-flex h-10 items-center rounded-lg border border-border bg-ivory px-4 text-sm font-medium text-charcoal hover:bg-surface-muted"
                >
                  <span lang={language}>{t("report.viewMine")}</span>
                </Link>
                <Button variant="ghost" onClick={handleStartAnother}>
                  <span lang={language}>{t("report.another")}</span>
                </Button>
              </div>
            </div>
          </Card>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            aria-busy={isSubmitting}
            className="space-y-6"
          >
            {submitError ? <ErrorState description={text(submitError)} /> : null}

            {Object.keys(errors).length > 0 ? (
              <div
                role="alert"
                aria-labelledby="complaint-error-summary-title"
                tabIndex={-1}
                ref={errorSummaryRef}
                className="rounded-xl border border-[var(--civic-danger-border)] bg-[var(--civic-danger-bg)] p-4 text-xs text-[var(--civic-danger-text)]"
              >
                <p id="complaint-error-summary-title" className="font-semibold">
                  <span lang={language}>{t("report.fixErrors")}</span>
                </p>
                <ul className="mt-1 list-disc space-y-0.5 pl-4">
                  {Object.entries(errors)
                    .filter(([, error]) => error)
                    .map(([field, error]) => {
                      const fieldId =
                        field === "title"
                          ? "complaint-title"
                          : field === "description"
                            ? "complaint-description"
                            : field === "categoryId"
                              ? "complaint-category"
                              : "location-landmark";
                      return (
                        <li key={field}>
                          <a
                            href={`#${fieldId}`}
                            lang={language}
                            className="underline underline-offset-2"
                          >
                            {error}
                          </a>
                        </li>
                      );
                    })}
                </ul>
              </div>
            ) : null}

            <Card>
              <CardHeader
                title={t("report.detailsTitle")}
                description={t("report.detailsDescription")}
                lang={language}
              />

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="complaint-title"
                    className="block text-sm font-medium text-charcoal"
                    lang={language}
                  >
                    <span lang={language}>{t("report.titleLabel")}</span>{" "}
                    <span aria-hidden="true" className="text-[var(--civic-danger-text)]">*</span>
                  </label>
                  <input
                    id="complaint-title"
                    type="text"
                    lang={language}
                    value={title}
                    maxLength={120}
                    required
                    aria-required="true"
                    onChange={(event) => {
                      setTitle(event.target.value);
                      if (errors.title) {
                        setErrors((prev) => ({ ...prev, title: undefined }));
                      }
                    }}
                    aria-invalid={Boolean(errors.title)}
                    aria-describedby={
                      errors.title ? "complaint-title-error" : undefined
                    }
                    placeholder={t("report.titlePlaceholder")}
                    className="mt-1.5 h-11 w-full rounded-lg border border-border bg-ivory px-3 text-sm text-charcoal placeholder:text-slate-muted"
                  />
                  {errors.title ? (
                    <p
                      id="complaint-title-error"
                      lang={language}
                      className="mt-1 text-xs font-medium text-[var(--civic-danger-text)]"
                    >
                      {errors.title}
                    </p>
                  ) : null}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="complaint-category"
                      className="block text-sm font-medium text-charcoal"
                      lang={language}
                    >
                      <span lang={language}>{t("report.categoryLabel")}</span>{" "}
                      <span aria-hidden="true" className="text-[var(--civic-danger-text)]">*</span>
                    </label>
                    <select
                      id="complaint-category"
                      lang={language}
                      value={categoryId}
                      required
                      aria-required="true"
                      onChange={(event) => {
                        setCategoryId(event.target.value);
                        if (errors.categoryId) {
                          setErrors((prev) => ({
                            ...prev,
                            categoryId: undefined,
                          }));
                        }
                      }}
                      aria-invalid={Boolean(errors.categoryId)}
                      aria-describedby={
                        errors.categoryId ? "complaint-category-error" : undefined
                      }
                      className="mt-1.5 h-11 w-full rounded-lg border border-border bg-ivory px-3 text-sm text-charcoal"
                    >
                      <option value="" lang={language}>{t("report.categoryPlaceholder")}</option>
                      {CIVIC_SERVICE_CATEGORIES.map((category) => (
                        <option key={category.id} value={category.id} lang="en">
                          {text(category.name)}
                        </option>
                      ))}
                    </select>
                    {errors.categoryId ? (
                      <p
                        id="complaint-category-error"
                        lang={language}
                        className="mt-1 text-xs font-medium text-[var(--civic-danger-text)]"
                      >
                        {errors.categoryId}
                      </p>
                    ) : null}
                    {selectedCategory ? (
                      <p className="mt-1.5 text-xs text-slate-muted" lang={language}>
                        {text(selectedCategory.description)} ({text("Routes to")}{" "}
                        <span className="font-medium text-charcoal">
                          {text(selectedCategory.functionalServiceGroup)}
                        </span>
                        )
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor="complaint-severity"
                      className="block text-sm font-medium text-charcoal"
                      lang={language}
                    >
                      <span lang={language}>{t("report.severityLabel")}</span>
                    </label>
                    <select
                      id="complaint-severity"
                      lang={language}
                      value={severity}
                      onChange={(event) => {
                        severityUserSetRef.current = true;
                        setSeverity(event.target.value as ComplaintSeverity);
                      }}
                      className="mt-1.5 h-11 w-full rounded-lg border border-border bg-ivory px-3 text-sm text-charcoal"
                    >
                      {SEVERITY_OPTIONS.map((option) => (
                        <option key={option} value={option} lang={language}>
                          {t(`severity.${option}`)}
                        </option>
                      ))}
                    </select>
                    <p className="mt-1.5 text-xs text-slate-muted">
                      <span lang={language}>{t("report.severityHelp")}</span>
                    </p>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="complaint-description"
                    className="block text-sm font-medium text-charcoal"
                    lang={language}
                  >
                    <span lang={language}>{t("report.descriptionLabel")}</span>{" "}
                    <span aria-hidden="true" className="text-[var(--civic-danger-text)]">*</span>
                  </label>
                  <textarea
                    id="complaint-description"
                    lang={language}
                    rows={4}
                    required
                    aria-required="true"
                    maxLength={5000}
                    value={description}
                    onChange={(event) => {
                      setDescriptionUserSet(true);
                      setDescription(event.target.value);
                      if (errors.description) {
                        setErrors((prev) => ({
                          ...prev,
                          description: undefined,
                        }));
                      }
                    }}
                    aria-invalid={Boolean(errors.description)}
                    aria-describedby={
                      errors.description
                        ? "complaint-description-error"
                        : undefined
                    }
                    placeholder={t("report.descriptionPlaceholder")}
                    className="mt-1.5 w-full rounded-lg border border-border bg-ivory p-3 text-sm text-charcoal placeholder:text-slate-muted"
                  />
                  {errors.description ? (
                    <p
                      id="complaint-description-error"
                      lang={language}
                      className="mt-1 text-xs font-medium text-[var(--civic-danger-text)]"
                    >
                      {errors.description}
                    </p>
                  ) : null}
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader
                title={t("report.photosTitle")}
                description={t("report.photosDescription")}
                lang={language}
              />
              <ImageUpload
                photos={photos}
                onChange={setPhotos}
                title={t("report.photoUploadTitle")}
                description={t("report.photosDescription")}
              />
            </Card>

            <Card>
              <CardHeader
                title={t("report.locationTitle")}
                description={t("report.locationDescription")}
                lang={language}
              />
              <LocationSelector
                value={location}
                onChange={(next) => {
                  setLocation(next);
                  if (errors.location) {
                    setErrors((prev) => ({ ...prev, location: undefined }));
                  }
                }}
                onCoordinatesInvalidChange={setCoordinatesInvalid}
                error={errors.location}
              />
            </Card>

            {isAutoAnalyzing && photos.length > 0 ? (
              <Card className="border-border bg-surface p-6 sm:p-8">
                <div className="flex items-start gap-3">
                  <span className="flex shrink-0 items-center justify-center rounded-lg bg-amber-soft text-amber-deep">
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="mt-0 font-heading text-base font-bold text-charcoal">
                      {t("report.aiAnalyzing")}
                    </h3>
                    <p className="mt-1 text-sm text-slate-muted" lang={language}>
                      {t("report.aiAnalyzingHelp")}
                    </p>
                  </div>
                </div>
              </Card>
            ) : null}

            {aiSuggestions ? (
              <Card
                className={`rounded-xl border border-amber-deep/30 bg-amber-soft/40 p-6 sm:p-8 ${
                  aiAnalysisError ? "border-amber-deep/50" : ""
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="flex shrink-0 items-center justify-center rounded-lg bg-amber-deep text-ivory">
                    <ShieldAlert className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="mt-0 font-heading text-base font-bold text-charcoal">
                      {t("report.aiSuggestions")}
                    </h3>
                    {aiSuggestions.detectedIssue ? (
                      <p className="mt-1 text-sm text-charcoal" lang={language}>
                        <span className="font-medium">{t("report.aiDetectedIssue")}: </span>
                        {aiSuggestions.detectedIssue}
                      </p>
                    ) : null}
                    <p className="mt-1 text-sm text-charcoal" lang={language}>
                      {t("report.aiCategoryLabel")} {aiSuggestions.suggestedCategoryName ?? text("Not available")}
                    </p>
                    <p className="mt-1 text-sm text-charcoal" lang={language}>
                      {t("report.aiUrgencyLabel")} {aiSuggestions.suggestedSeverity ?? text("Not available")}
                    </p>
                    <p className="mt-1 text-sm text-charcoal" lang={language}>
                      <span className="font-medium">{t("report.aiServiceGroup")}: </span>
                      {aiSuggestions.recommendedServiceGroup ?? text("Not available")}
                    </p>
                    <p className="mt-1 text-sm text-charcoal" lang={language}>
                      <span className="font-medium">{t("report.aiConfidence")}: </span>
                      {aiSuggestions.confidence === null ? text("Not available") : aiSuggestions.confidence}%
                    </p>
                    {analysisTimingMs ? (
                      <p className="mt-1 text-xs text-slate-muted" lang={language}>
                        Upload {analysisTimingMs.upload}ms • Model {analysisTimingMs.inference}ms • Total {analysisTimingMs.total}ms
                      </p>
                    ) : null}
                    <p className="mt-1 text-xs text-slate-muted" lang={language}>
                      {t("report.aiDamageDescription")}:{" "}
                      {aiSuggestions.visibleDamageDescription ?? text("Not described")}
                    </p>
                    {!descriptionUserSet && aiSuggestions.visibleDamageDescription ? (
                      <button
                        type="button"
                        onClick={() => {
                          setDescription(aiSuggestions.visibleDamageDescription ?? "");
                          setDescriptionUserSet(true);
                        }}
                        className="mt-2 inline-flex h-9 items-center justify-center rounded-lg border border-border bg-ivory px-3 text-xs font-medium text-charcoal hover:bg-surface-muted"
                      >
                        {t("report.aiApplyDescription")}
                      </button>
                    ) : null}
                    {aiSuggestions.publicSafetyRisks && aiSuggestions.publicSafetyRisks !== "none visible" ? (
                      <p className="mt-1 text-xs text-amber-deep" lang={language}>
                        <span className="font-medium">{t("report.aiSafetyRisks")}: </span>
                        {aiSuggestions.publicSafetyRisks}
                      </p>
                    ) : null}
                    <p className="mt-1 text-xs text-slate-muted" lang={language}>
                      {t("report.aiUncertainty")}:{" "}
                      {aiSuggestions.uncertainty ?? text("None stated")}
                    </p>
                    <p className="mt-1 text-xs text-slate-muted italic" lang={language}>
                      {t("report.aiCanEdit")}
                    </p>
                    {aiAnalysisError ? (
                      <div className="mt-2 flex items-start gap-2">
                        <p className="mt-2 text-xs font-medium text-amber-deep" lang={language}>
                          {aiAnalysisError}
                        </p>
                        {failedAnalysisPhotos.size > 0 ? (
                          <button
                            type="button"
                            onClick={() => {
                              failedAnalysisPhotos.forEach((pid) => {
                                void retryAnalysis(pid);
                              });
                            }}
                            className="mt-1 inline-flex h-9 items-center justify-center rounded-lg border border-border bg-ivory px-3 text-xs font-medium text-charcoal hover:bg-surface-muted"
                          >
                            {t("report.aiRetryAnalysis")}
                          </button>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </div>
              </Card>
            ) : null}

            {aiAnalysisError && !aiSuggestions ? (
              <div className="rounded-lg border border-[var(--civic-danger-border)] bg-[var(--civic-danger-bg)] px-3 py-2 text-xs font-medium text-[var(--civic-danger-text)]" lang={language}>
                {aiAnalysisError}
                {failedAnalysisPhotos.size > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      failedAnalysisPhotos.forEach((pid) => {
                        void retryAnalysis(pid);
                      });
                    }}
                    className="mt-2 inline-flex h-9 items-center justify-center rounded-lg border border-border bg-ivory px-3 text-xs font-medium text-charcoal hover:bg-surface-muted"
                  >
                    {t("report.aiRetryAnalysis")}
                  </button>
                ) : null}
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface p-4">
              <p className="text-xs text-slate-muted" lang={language}>
                {t("report.submitHelp")}
              </p>
              <div className="flex items-center gap-3">
                <Link
                  href="/citizen"
                  className="inline-flex h-10 items-center rounded-lg border border-border bg-ivory px-4 text-sm font-medium text-charcoal hover:bg-surface-muted"
                >
                  <span lang={language}>{t("report.cancel")}</span>
                </Link>
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                      <span lang={language}>{t("report.submitting")}</span>
                    </>
                  ) : (
                    <span lang={language}>{t("report.submit")}</span>
                  )}
                </Button>
              </div>
            </div>
          </form>
        )}
      </div>
    </AppShell>
  );
}
