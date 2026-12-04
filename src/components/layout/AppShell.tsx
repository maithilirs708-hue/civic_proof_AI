"use client";

import React from "react";
import { usePathname, useRouter } from "next/navigation";
import { DemoNoticeBanner } from "./DemoNoticeBanner";
import { PublicNavbar } from "./PublicNavbar";
import { AppSidebar } from "./AppSidebar";
import { Footer } from "./Footer";
import { SkipToMainLink } from "./SkipToMainLink";
import { useAuth } from "@/services/authContext";
import { useEffect } from "react";

export function AppShell({
  children,
  showSidebar = false,
}: {
  readonly children: React.ReactNode;
  readonly showSidebar?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, isDemoMode } = useAuth();
  const requiresSignIn =
    pathname.startsWith("/citizen") ||
    pathname.startsWith("/officer") ||
    pathname.startsWith("/complaints") ||
    pathname.startsWith("/pulse");
  const requiresOfficer =
    pathname.startsWith("/officer") || pathname.startsWith("/pulse");
  const lacksAccess =
    !isDemoMode &&
    requiresSignIn &&
    (!user || (requiresOfficer && user.role !== "Officer"));

  useEffect(() => {
    if (lacksAccess && !isLoading) {
      router.replace(
        user ? "/citizen" : `/auth/sign-in?returnTo=${encodeURIComponent(pathname)}`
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
          {!isDemoMode && requiresSignIn && (isLoading || lacksAccess) ? (
            <p role="status" className="rounded-xl border border-border bg-surface p-4 text-sm text-slate-muted">
              Checking your CivicProof account access…
            </p>
          ) : children}
        </main>
      </div>

      <Footer />
    </div>
  );
}
