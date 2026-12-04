import React from "react";
import { DemoNoticeBanner } from "./DemoNoticeBanner";
import { PublicNavbar } from "./PublicNavbar";
import { AppSidebar } from "./AppSidebar";
import { Footer } from "./Footer";

export function AppShell({
  children,
  showSidebar = false,
}: {
  readonly children: React.ReactNode;
  readonly showSidebar?: boolean;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-ivory text-charcoal">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-forest focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-ivory"
      >
        Skip to main content
      </a>
      <DemoNoticeBanner />
      <PublicNavbar />

      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-6 px-4 py-8 sm:px-6 lg:px-8">
        {showSidebar ? <AppSidebar /> : null}
        <main id="main-content" className="min-w-0 flex-1">
          {children}
        </main>
      </div>

      <Footer />
    </div>
  );
}
