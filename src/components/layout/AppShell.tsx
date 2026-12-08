"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { DemoNoticeBanner } from "./DemoNoticeBanner";
import { PublicNavbar } from "./PublicNavbar";
import { AppSidebar } from "./AppSidebar";
import { Footer } from "./Footer";
import { SkipToMainLink } from "./SkipToMainLink";
import { useAuth } from "@/services/authContext";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

function AccessDeniedPortal({
  language,
  text,
  returnHref,
  returnLabel,
}: {
  readonly language: "en" | "kn";
  readonly text: (value: string) => string;
  readonly returnHref: string;
  readonly returnLabel: string;
}) {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <div className="rounded-xl border border-border bg-surface p-6 text-sm">
        <p className="font-semibold text-charcoal">
          {text("This portal is not available for your account.")}
        </p>
        <p className="mt-2 text-slate-muted">
          {text("Sign in with the appropriate account to access this workspace.")}
        </p>
      </div>
      <div className="mt-6 flex items-center gap-3">
        <Link
          href={returnHref}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-4 py-3 text-sm font-medium text-charcoal hover:bg-surface-muted"
        >
          <span lang={language}>{returnLabel}</span>
        </Link>
        <Link
          href="/auth/sign-in"
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-4 py-3 text-sm font-medium text-charcoal hover:bg-surface-muted"
        >
          <span lang={language}>{text("Sign in")}</span>
        </Link>
      </div>
    </main>
  );
}

export function AppShell({
  children,
  showSidebar = false,
}: {
  readonly children: React.ReactNode;
  readonly showSidebar?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const { language, text } = useInterfaceLanguage();
  const requiresSignIn =
    pathname.startsWith("/citizen") ||
    pathname.startsWith("/officer") ||
    pathname.startsWith("/complaints") ||
    pathname.startsWith("/pulse");
  const requiresOfficer = pathname.startsWith("/officer");
  const requiresCitizen = pathname.startsWith("/citizen");
  const isUnauthenticated = requiresSignIn && !user;
  const lacksRoleAccess =
    requiresSignIn &&
    user &&
    ((requiresOfficer && user.role !== "Officer") ||
      (requiresCitizen && user.role !== "Citizen"));
  const lacksAccess = isUnauthenticated || lacksRoleAccess;
  const roleHome = user?.role === "Officer" ? "/officer" : "/citizen";
  const returnLabel =
    user?.role === "Officer"
      ? text("Return to Officer Workbench")
      : text("Return to My complaints");

  useEffect(() => {
    if (isUnauthenticated && !isLoading) {
      router.replace(`/auth/sign-in?returnTo=${encodeURIComponent(pathname)}`);
    }
  }, [isUnauthenticated, isLoading, pathname, router, user]);

  return (
    <div className="flex min-h-screen flex-col bg-ivory text-charcoal">
      <SkipToMainLink />
      <DemoNoticeBanner />
      <PublicNavbar />

      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-4 px-3 py-5 sm:gap-6 sm:px-6 sm:py-8 lg:px-8">
        {showSidebar ? <AppSidebar /> : null}
        <main
          id="main-content"
          className="min-w-0 flex-1"
          aria-busy={requiresSignIn && (lacksAccess || isLoading)}
        >
        {requiresSignIn && (isLoading || isUnauthenticated) ? (
          <p role="status" className="rounded-xl border border-border bg-surface p-4 text-sm text-slate-muted">
            {text("Checking your CivicProof account access…")}
          </p>
        ) : lacksRoleAccess ? (
          <AccessDeniedPortal
            language={language}
            text={text}
            returnHref={roleHome}
            returnLabel={returnLabel}
          />
        ) : children}
        </main>
      </div>

      <Footer />
    </div>
  );
}
