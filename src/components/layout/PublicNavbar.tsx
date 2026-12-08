"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShieldCheck, X } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  useInterfaceLanguage,
  type InterfaceMessageKey,
} from "@/services/interfaceLanguage";

export interface NavItem {
  readonly href: string;
  readonly messageKey: InterfaceMessageKey;
}

const PRIMARY_NAV_ITEMS: readonly NavItem[] = [
  { href: "/", messageKey: "nav.overview" },
  { href: "/citizen", messageKey: "nav.citizen" },
  { href: "/citizen/report", messageKey: "nav.report" },
  { href: "/officer", messageKey: "nav.officer" },
  { href: "/pulse", messageKey: "nav.pulse" },
  { href: "/local-context", messageKey: "nav.data" },
];

export function PublicNavbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { language, setLanguage, t } = useInterfaceLanguage();
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        menuButtonRef.current?.focus();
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
            <span className="mt-0.5 hidden text-[11px] font-medium text-slate-muted sm:block">
              India&#39;s Civic Grievance &amp; Accountability Platform
            </span>
          </span>
        </Link>

        <nav
          aria-label={t("nav.primary")}
          lang={language}
          className="hidden items-center gap-0.5 xl:flex"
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
                <span lang={language}>{t(item.messageKey)}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-2 xl:flex">
          <label htmlFor="interface-language-desktop" className="sr-only" lang={language}>
            {t("nav.language")}
          </label>
          <select
            id="interface-language-desktop"
            value={language}
            onChange={(event) =>
              setLanguage(event.target.value as "en" | "kn")
            }
            aria-describedby="language-coverage-desktop"
            className="h-11 rounded-lg border border-border bg-surface px-2 text-sm font-medium text-charcoal"
          >
            <option value="en" lang="en">English</option>
            <option value="kn" lang="kn">ಕನ್ನಡ</option>
          </select>
          <span id="language-coverage-desktop" className="sr-only" lang={language}>
            {t("nav.languageScope")}
          </span>
          <Link
            href="/auth/sign-in"
            className="inline-flex min-h-11 items-center whitespace-nowrap rounded-lg border border-border bg-surface px-3 text-[13px] font-medium text-charcoal transition-colors hover:bg-surface-muted xl:px-3.5 xl:text-sm"
          >
            <span lang={language}>{t("nav.signIn")}</span>
          </Link>
          <Link
            href="/citizen/report"
            className="inline-flex min-h-11 items-center whitespace-nowrap rounded-lg bg-forest px-3 text-[13px] font-medium text-ivory transition-colors hover:bg-forest-hover xl:px-3.5 xl:text-sm"
          >
            <span lang={language}>{t("nav.reportAction")}</span>
          </Link>
        </div>

        <button
          ref={menuButtonRef}
          lang={language}
          type="button"
          aria-expanded={mobileOpen}
          aria-controls="mobile-primary-nav"
          aria-label={mobileOpen ? t("nav.closeMenu") : t("nav.openMenu")}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-surface text-charcoal xl:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      <div
        id="mobile-primary-nav"
        hidden={!mobileOpen}
        className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-border bg-surface px-4 py-4 xl:hidden"
      >
          <nav aria-label={t("nav.primary")} lang={language} className="flex flex-col gap-1">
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
                    "min-h-11 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-emerald-soft text-forest"
                      : "text-charcoal hover:bg-surface-muted"
                  )}
                >
                  <span lang={language}>{t(item.messageKey)}</span>
                </Link>
              );
            })}
            <div className="mt-3 flex flex-col gap-2 border-t border-border pt-3">
              <label
                htmlFor="interface-language-mobile"
                className="text-xs font-medium text-charcoal"
                lang={language}
              >
                {t("nav.language")}
              </label>
              <select
                id="interface-language-mobile"
                value={language}
                onChange={(event) =>
                  setLanguage(event.target.value as "en" | "kn")
                }
                aria-describedby="language-coverage-mobile"
                className="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-charcoal"
              >
                <option value="en" lang="en">English</option>
                <option value="kn" lang="kn">ಕನ್ನಡ</option>
              </select>
              <span id="language-coverage-mobile" className="sr-only" lang={language}>
                {t("nav.languageScope")}
              </span>
              <Link
                href="/auth/sign-in"
                onClick={() => setMobileOpen(false)}
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border bg-surface px-4 text-sm font-medium text-charcoal"
              >
                <span lang={language}>{t("nav.signInDemo")}</span>
              </Link>
              <Link
                href="/citizen/report"
                onClick={() => setMobileOpen(false)}
                className="inline-flex min-h-11 items-center justify-center rounded-lg bg-forest px-4 text-sm font-medium text-ivory"
              >
                <span lang={language}>{t("nav.reportAction")}</span>
              </Link>
            </div>
          </nav>
      </div>
      {language === "kn" ? (
        <p
          role="status"
          className="border-t border-border-subtle bg-ivory px-4 py-2 text-xs text-slate-muted sm:px-6 lg:px-8"
        >
          <span lang="kn">{t("nav.languageScope")}</span>
        </p>
      ) : null}
    </header>
  );
}
