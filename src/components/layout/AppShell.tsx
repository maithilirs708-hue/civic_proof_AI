import React from "react";
import { DemoNoticeBanner } from "./DemoNoticeBanner";
import { PublicNavbar } from "./PublicNavbar";
import { AppSidebar } from "./AppSidebar";
import { Footer } from "./Footer";
import { SkipToMainLink } from "./SkipToMainLink";

export function AppShell({
  children,
  showSidebar = false,
}: {
  readonly children: React.ReactNode;
  readonly showSidebar?: boolean;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-ivory text-charcoal">
      <SkipToMainLink />
      <DemoNoticeBanner />
      <PublicNavbar />

      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-4 px-3 py-5 sm:gap-6 sm:px-6 sm:py-8 lg:px-8">
        {showSidebar ? <AppSidebar /> : null}
        <main id="main-content" className="min-w-0 flex-1">
          {children}
        </main>
      </div>

      <Footer />
    </div>
  );
}
