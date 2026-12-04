"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  ClipboardList,
  Database,
  FilePlus2,
  Home,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/cn";
import {
  useInterfaceLanguage,
  type InterfaceMessageKey,
} from "@/services/interfaceLanguage";

interface SidebarLink {
  readonly href: string;
  readonly messageKey: InterfaceMessageKey;
  readonly icon: React.ComponentType<{ className?: string }>;
}

const SIDEBAR_LINKS: readonly SidebarLink[] = [
  { href: "/", messageKey: "sidebar.overview", icon: Home },
  { href: "/citizen", messageKey: "sidebar.complaints", icon: ClipboardList },
  { href: "/citizen/report", messageKey: "sidebar.report", icon: FilePlus2 },
  { href: "/officer", messageKey: "sidebar.officer", icon: ShieldCheck },
  { href: "/pulse", messageKey: "sidebar.pulse", icon: BarChart3 },
  { href: "/local-context", messageKey: "sidebar.data", icon: Database },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { language, t } = useInterfaceLanguage();

  return (
    <aside
      aria-label={t("sidebar.label")}
      lang={language}
      className="hidden w-60 shrink-0 lg:block"
    >
      <div className="sticky top-24 rounded-xl border border-border bg-surface p-3">
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-muted" lang={language}>
          {t("sidebar.workspaces")}
        </p>
        <nav className="flex flex-col gap-1">
          {SIDEBAR_LINKS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href ||
                  (item.href !== "/citizen" && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-emerald-soft text-forest"
                    : "text-slate-muted hover:bg-surface-muted hover:text-charcoal"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span lang={language}>{t(item.messageKey)}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
