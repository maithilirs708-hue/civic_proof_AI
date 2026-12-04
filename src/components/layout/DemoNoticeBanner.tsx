"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw, ShieldAlert } from "lucide-react";
import type { DemoRole } from "@/services/contracts";
import { useDemoStore } from "@/services/demoStore";
import { useAuth } from "@/services/authContext";
import { Button } from "@/components/ui/Button";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

const ROLE_OPTIONS: ReadonlyArray<{ value: DemoRole }> = [
  { value: "public" },
  { value: "citizen" },
  { value: "officer" },
];

export function DemoNoticeBanner() {
  const router = useRouter();
  const { isDemoMode, user, logout } = useAuth();
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const {
    activeRole,
    switchDemoRole,
    refreshData,
    storageWarning,
    isLoading,
  } = useDemoStore();
  const { language, t } = useInterfaceLanguage();

  return (
    <div className="border-b border-[var(--civic-warning-border)] bg-[var(--civic-warning-bg)] text-charcoal">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-2 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-start gap-2 sm:items-center">
          <ShieldAlert
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--civic-warning-text)] sm:mt-0"
            aria-hidden="true"
          />
          <p className="leading-snug">
            <span className="font-semibold text-[var(--civic-warning-text)]">
              <span lang={language}>
                {isDemoMode ? t("demo.mode") : "Authenticated Access"}
              </span>
            </span>{" "}
            <span lang={language}>
              {isDemoMode
                ? t("demo.notice")
                : "This prototype uses self-hosted accounts; account access does not imply production readiness."}
            </span>
          </p>
        </div>

        {isDemoMode ? (
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="demo-role-select" className="sr-only" lang={language}>
              {t("demo.role")}
            </label>
            <select
              id="demo-role-select"
              value={activeRole}
              onChange={(event) => switchDemoRole(event.target.value as DemoRole)}
              className="h-11 rounded-md border border-border bg-surface px-2.5 text-xs font-medium text-charcoal sm:h-8"
            >
              {ROLE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value} lang={language}>
                  {t(
                    option.value === "public"
                      ? "demo.public"
                      : option.value === "citizen"
                        ? "demo.citizen"
                        : "demo.officer"
                  )}
                </option>
              ))}
            </select>
            <Button
              variant="outline"
              size="sm"
              onClick={refreshData}
              title={t("demo.refreshTitle")}
              disabled={isLoading}
              aria-busy={isLoading}
              aria-label={isLoading ? t("demo.loading") : t("demo.refresh")}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span lang={language}>{t("demo.refresh")}</span>
            </Button>
          </div>
        ) : user ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium">{user.email}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                setLogoutError(null);
                try {
                  await logout();
                  router.replace("/auth/sign-in");
                } catch (error) {
                  setLogoutError(
                    error instanceof Error ? error.message : "Unable to sign out. Please try again."
                  );
                }
              }}
            >
              Sign out
            </Button>
          </div>
        ) : null}
      </div>
      {storageWarning ? (
        <p
          role="alert"
          className="mx-auto max-w-7xl px-4 pb-2 text-xs font-medium text-[var(--civic-danger-text)] sm:px-6 lg:px-8"
        >
          {language === "kn" ? (
            <>
              <span lang="kn">{t("demo.loadError")}</span>{" "}
              <span lang="en">{storageWarning}</span>
            </>
          ) : (
            <span lang="en">{storageWarning}</span>
          )}
        </p>
      ) : null}
      {logoutError ? (
        <p role="alert" className="mx-auto max-w-7xl px-4 pb-2 text-xs font-medium text-[var(--civic-danger-text)] sm:px-6 lg:px-8">
          {logoutError}
        </p>
      ) : null}
      {isLoading ? (
        <p
          role="status"
          aria-live="polite"
          className="mx-auto max-w-7xl px-4 pb-2 text-xs font-medium text-slate-muted sm:px-6 lg:px-8"
        >
          <span lang={language}>{t("demo.loading")}</span>
        </p>
      ) : null}
    </div>
  );
}
