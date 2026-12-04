"use client";

import React from "react";
import { RotateCcw, ShieldAlert } from "lucide-react";
import type { DemoRole } from "@/services/contracts";
import { useDemoStore } from "@/services/demoStore";
import { Button } from "@/components/ui/Button";

const ROLE_OPTIONS: ReadonlyArray<{ value: DemoRole; label: string }> = [
  { value: "public", label: "Public view" },
  { value: "citizen", label: "Citizen demo" },
  { value: "officer", label: "Officer demo" },
];

export function DemoNoticeBanner() {
  const {
    activeRole,
    switchDemoRole,
    refreshData,
    storageWarning,
    isLoading,
  } = useDemoStore();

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
              Demonstration Mode:
            </span>{" "}
            Synthetic demonstration records only. Role switching previews UI
            layouts and is not authentication; no passwords are collected or
            stored.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="demo-role-select" className="sr-only">
            Preview role
          </label>
          <select
            id="demo-role-select"
            value={activeRole}
            onChange={(event) =>
              switchDemoRole(event.target.value as DemoRole)
            }
            className="h-8 rounded-md border border-border bg-surface px-2.5 text-xs font-medium text-charcoal"
          >
            {ROLE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <Button
            variant="outline"
            size="sm"
            onClick={refreshData}
            title="Reload persisted complaint data from the backend"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Refresh backend data</span>
          </Button>
        </div>
      </div>
      {storageWarning ? (
        <p
          role="status"
          className="mx-auto max-w-7xl px-4 pb-2 text-xs font-medium text-[var(--civic-danger-text)] sm:px-6 lg:px-8"
        >
          {storageWarning}
        </p>
      ) : null}
      {isLoading ? (
        <p
          role="status"
          className="mx-auto max-w-7xl px-4 pb-2 text-xs font-medium text-slate-muted sm:px-6 lg:px-8"
        >
          Loading complaint records from the CivicProof backend…
        </p>
      ) : null}
    </div>
  );
}
