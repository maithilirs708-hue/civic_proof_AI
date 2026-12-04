"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShieldCheck, X } from "lucide-react";
import { cn } from "@/lib/cn";

export interface NavItem {
  readonly href: string;
  readonly label: string;
}

const PRIMARY_NAV_ITEMS: readonly NavItem[] = [
  { href: "/", label: "Overview" },
  { href: "/citizen", label: "Citizen Portal" },
  { href: "/citizen/report", label: "Report Problem" },
  { href: "/officer", label: "Officer Workbench" },
  { href: "/pulse", label: "CivicPulse" },
  { href: "/local-context", label: "Moodabidri Data" },
];

export function PublicNavbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 rounded-md py-1 text-left"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-forest text-ivory">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="whitespace-nowrap">
            <span className="block font-heading text-base font-bold leading-none text-charcoal">
              CivicProof AI
            </span>
            <span className="mt-0.5 block text-[11px] font-medium text-slate-muted">
              Moodabidri, Karnataka
            </span>
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-0.5 lg:flex xl:gap-1"
        >
          {PRIMARY_NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "whitespace-nowrap rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors xl:px-3 xl:text-sm",
                  isActive
                    ? "bg-emerald-soft text-forest"
                    : "text-slate-muted hover:bg-surface-muted hover:text-charcoal"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <Link
            href="/auth/sign-in"
            className="inline-flex h-9 items-center whitespace-nowrap rounded-lg border border-border bg-surface px-3 text-[13px] font-medium text-charcoal transition-colors hover:bg-surface-muted xl:px-3.5 xl:text-sm"
          >
            Sign in
          </Link>
          <Link
            href="/citizen/report"
            className="inline-flex h-9 items-center whitespace-nowrap rounded-lg bg-forest px-3 text-[13px] font-medium text-ivory transition-colors hover:bg-forest-hover xl:px-3.5 xl:text-sm"
          >
            Report a problem
          </Link>
        </div>

        <button
          type="button"
          aria-expanded={mobileOpen}
          aria-controls="mobile-primary-nav"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface text-charcoal lg:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen ? (
        <div
          id="mobile-primary-nav"
          className="border-t border-border bg-surface px-4 py-4 lg:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {PRIMARY_NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-emerald-soft text-forest"
                      : "text-charcoal hover:bg-surface-muted"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="mt-3 flex flex-col gap-2 border-t border-border pt-3">
              <Link
                href="/auth/sign-in"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-surface px-4 text-sm font-medium text-charcoal"
              >
                Sign in (Demo)
              </Link>
              <Link
                href="/citizen/report"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-10 items-center justify-center rounded-lg bg-forest px-4 text-sm font-medium text-ivory"
              >
                Report a problem
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
