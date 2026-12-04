"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { useDemoStore } from "@/services/demoStore";
import { useAuth } from "@/services/authContext";
import { Button } from "@/components/ui/Button";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

export function DemoNoticeBanner() {
  const router = useRouter();
  const { user, isLoading: isAuthLoading, logout } = useAuth();
  const { storageWarning, isLoading } = useDemoStore();
  const { language, t, text } = useInterfaceLanguage();
  const [logoutError, setLogoutError] = useState<string | null>(null);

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
              <span lang={language}>{text(user ? "Authenticated account" : "Account required")}</span>
            </span>{" "}
            <span lang={language}>
              {user
                ? text(`Signed in as ${user.role}. Complaint records are demonstration data.`)
                : text("Sign in as a citizen to file complaints. Complaint records are demonstration data.")}
            </span>
          </p>
        </div>

        {user ? (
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
              {text("Sign out")}
            </Button>
          </div>
        ) : !isAuthLoading ? (
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/auth/sign-in"
              className="font-medium text-forest underline-offset-4 hover:underline"
            >
              {text("Sign in")}
            </Link>
            <Link
              href="/auth/register"
              className="font-medium text-forest underline-offset-4 hover:underline"
            >
              {text("Create account")}
            </Link>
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
              <span lang={language}>{text(storageWarning)}</span>
            </>
          ) : (
            <span lang="en">{storageWarning}</span>
          )}
        </p>
      ) : null}
      {logoutError ? (
        <p
          role="alert"
          className="mx-auto max-w-7xl px-4 pb-2 text-xs font-medium text-[var(--civic-danger-text)] sm:px-6 lg:px-8"
        >
          {text(logoutError)}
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
