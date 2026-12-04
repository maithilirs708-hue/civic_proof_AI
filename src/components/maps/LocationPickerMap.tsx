"use client";

import dynamic from "next/dynamic";
import type { MapCoordinates } from "./LocationPickerMapInner";

export type { MapCoordinates };

export const LocationPickerMap = dynamic(
  () => import("./LocationPickerMapInner"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-64 w-full items-center justify-center rounded-xl border border-border bg-surface-muted text-xs text-slate-muted">
        Loading OpenStreetMap view...
      </div>
    ),
  }
);
