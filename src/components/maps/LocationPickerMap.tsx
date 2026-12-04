"use client";

import dynamic from "next/dynamic";
import { ExternalLink, Navigation } from "lucide-react";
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
  readonly accuracyMeters?: number | null;
}) {
  return <DynamicLocationPickerMap {...props} />;
}

export function MapDirectionsLinks({
  coordinates,
}: {
  readonly coordinates: MapCoordinates;
}) {
  const { text } = useInterfaceLanguage();
  const googleDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${coordinates.lat},${coordinates.lng}`)}`;
  const openStreetMapUrl = `https://www.openstreetmap.org/?mlat=${encodeURIComponent(String(coordinates.lat))}&mlon=${encodeURIComponent(String(coordinates.lng))}#map=17/${encodeURIComponent(String(coordinates.lat))}/${encodeURIComponent(String(coordinates.lng))}`;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <a
        href={googleDirectionsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-forest px-3 text-xs font-semibold text-ivory transition-colors hover:bg-forest-hover"
      >
        <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{text("Open directions")}</span>
      </a>
      <a
        href={openStreetMapUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-charcoal transition-colors hover:bg-surface-muted"
      >
        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{text("View in OpenStreetMap")}</span>
      </a>
    </div>
  );
}
