"use client";

import dynamic from "next/dynamic";
import type { MapCoordinates } from "./LocationPickerMapInner";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

export type { MapCoordinates };

const DynamicLocationPickerMap = dynamic(
  () => import("./LocationPickerMapInner"),
  {
    ssr: false,
    loading: LocationMapLoading,
  }
);

function LocationMapLoading() {
  const { language, t } = useInterfaceLanguage();
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex h-64 w-full items-center justify-center rounded-xl border border-border bg-surface-muted text-xs text-slate-muted"
    >
      <span lang={language}>{t("upload.loading")}</span>
    </div>
  );
}

export function LocationPickerMap(props: {
  readonly coordinates: MapCoordinates | null;
  readonly onSelectCoordinates?: (coordinates: MapCoordinates) => void;
  readonly interactive?: boolean;
  readonly heightClass?: string;
}) {
  return <DynamicLocationPickerMap {...props} />;
}
