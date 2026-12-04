"use client";

import React, { useEffect, useRef, useState } from "react";
import type { MapCoordinates } from "./LocationPickerMapInner";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

export function CoordinateInputFields({
  coordinates,
  onChange,
  onValidityChange,
  idPrefix,
}: {
  readonly coordinates: MapCoordinates | null;
  readonly onChange: (coordinates: MapCoordinates | null) => void;
  readonly onValidityChange?: (isInvalid: boolean) => void;
  readonly idPrefix: string;
}) {
  const { language, t } = useInterfaceLanguage();
  const [draft, setDraft] = useState({
    lat: coordinates ? String(coordinates.lat) : "",
    lng: coordinates ? String(coordinates.lng) : "",
  });
  const [error, setError] = useState<string | null>(null);
  const skipSyncFor = useRef<string | null>(null);
  const onValidityChangeRef = useRef(onValidityChange);
  const latitude = coordinates?.lat ?? null;
  const longitude = coordinates?.lng ?? null;

  useEffect(() => {
    onValidityChangeRef.current = onValidityChange;
  }, [onValidityChange]);

  useEffect(() => {
    const coordinateKey =
      latitude !== null && longitude !== null
        ? `${latitude},${longitude}`
        : "";
    if (skipSyncFor.current === coordinateKey) {
      skipSyncFor.current = null;
      return;
    }
    skipSyncFor.current = null;
    setDraft({
      lat: latitude !== null ? String(latitude) : "",
      lng: longitude !== null ? String(longitude) : "",
    });
    setError(null);
    onValidityChangeRef.current?.(false);
  }, [latitude, longitude]);

  const updateCoordinate = (axis: "lat" | "lng", rawValue: string) => {
    const next = { ...draft, [axis]: rawValue };
    setDraft(next);

    if (!next.lat.trim() && !next.lng.trim()) {
      skipSyncFor.current = "";
      setError(null);
      onValidityChangeRef.current?.(false);
      onChange(null);
      return;
    }
    if (!next.lat.trim() || !next.lng.trim()) {
      skipSyncFor.current = "";
      setError(t("location.coordinatesPairError"));
      onValidityChangeRef.current?.(true);
      onChange(null);
      return;
    }

    const lat = Number(next.lat);
    const lng = Number(next.lng);
    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      skipSyncFor.current = "";
      setError(t("location.coordinatesRangeError"));
      onValidityChangeRef.current?.(true);
      onChange(null);
      return;
    }

    skipSyncFor.current = `${lat},${lng}`;
    setError(null);
    onValidityChangeRef.current?.(false);
    onChange({ lat, lng });
  };

  const helpId = `${idPrefix}-coordinate-help`;
  const errorId = `${idPrefix}-coordinate-error`;

  return (
    <fieldset className="space-y-2">
      <legend className="text-xs font-medium text-charcoal" lang={language}>
        {t("location.coordinatesTitle")}
      </legend>
      <p id={helpId} className="text-xs text-slate-muted" lang={language}>
        {t("location.coordinatesHelp")}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`${idPrefix}-latitude`}
            className="block text-xs font-medium text-charcoal"
            lang={language}
          >
            {t("location.latitude")}
          </label>
          <input
            id={`${idPrefix}-latitude`}
            type="number"
            inputMode="decimal"
            step="any"
            min="-90"
            max="90"
            value={draft.lat}
            onChange={(event) => updateCoordinate("lat", event.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${helpId} ${errorId}` : helpId}
            className="mt-1 h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-charcoal"
          />
        </div>
        <div>
          <label
            htmlFor={`${idPrefix}-longitude`}
            className="block text-xs font-medium text-charcoal"
            lang={language}
          >
            {t("location.longitude")}
          </label>
          <input
            id={`${idPrefix}-longitude`}
            type="number"
            inputMode="decimal"
            step="any"
            min="-180"
            max="180"
            value={draft.lng}
            onChange={(event) => updateCoordinate("lng", event.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${helpId} ${errorId}` : helpId}
            className="mt-1 h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-charcoal"
          />
        </div>
      </div>
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="text-xs font-medium text-[var(--civic-danger-text)]"
          lang={language}
        >
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
