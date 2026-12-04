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

interface SidebarLink {
  readonly href: string;
  readonly label: string;
  readonly icon: React.ComponentType<{ className?: string }>;
}

const SIDEBAR_LINKS: readonly SidebarLink[] = [
  { href: "/", label: "Platform Overview", icon: Home },
  { href: "/citizen", label: "My Complaints", icon: ClipboardList },
  { href: "/citizen/report", label: "Report a Problem", icon: FilePlus2 },
  { href: "/officer", label: "Officer Workbench", icon: ShieldCheck },
  { href: "/pulse", label: "CivicPulse Analytics", icon: BarChart3 },
  { href: "/local-context", label: "Moodabidri Data", icon: Database },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside
      aria-label="Workspace navigation"
      className="hidden w-60 shrink-0 lg:block"
    >
      <div className="sticky top-24 rounded-xl border border-border bg-surface p-3">
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-muted">
          Workspaces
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
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-emerald-soft text-forest"
                    : "text-slate-muted hover:bg-surface-muted hover:text-charcoal"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
