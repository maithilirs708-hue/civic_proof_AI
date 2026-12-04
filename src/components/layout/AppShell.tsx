"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { DemoNoticeBanner } from "./DemoNoticeBanner";
import { PublicNavbar } from "./PublicNavbar";
import { AppSidebar } from "./AppSidebar";
import { Footer } from "./Footer";
import { SkipToMainLink } from "./SkipToMainLink";
import { useAuth } from "@/services/authContext";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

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
  const { text } = useInterfaceLanguage();
  const requiresSignIn =
    pathname.startsWith("/citizen") ||
    pathname.startsWith("/officer") ||
    pathname.startsWith("/complaints") ||
    pathname.startsWith("/pulse");
  const requiresOfficer =
    pathname.startsWith("/officer") || pathname.startsWith("/pulse");
  const requiresCitizen = pathname.startsWith("/citizen");
  const lacksAccess =
    requiresSignIn &&
    (!user ||
      (requiresOfficer && user.role !== "Officer") ||
      (requiresCitizen && user.role !== "Citizen"));

  useEffect(() => {
    if (lacksAccess && !isLoading) {
      router.replace(
        user
          ? user.role === "Officer"
            ? "/officer"
            : "/citizen"
          : `/auth/sign-in?returnTo=${encodeURIComponent(pathname)}`
      );
    }
  }, [isLoading, lacksAccess, pathname, router, user]);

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
          {requiresSignIn && (isLoading || lacksAccess) ? (
            <p role="status" className="rounded-xl border border-border bg-surface p-4 text-sm text-slate-muted">
              {text("Checking your CivicProof account access…")}
            </p>
          ) : children}
        </main>
      </div>

      <Footer />
    </div>
  );
}
