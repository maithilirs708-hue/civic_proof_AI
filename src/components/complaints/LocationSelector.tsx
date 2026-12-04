"use client";

import { MapPin, RotateCcw, ShieldAlert } from "lucide-react";
import {
  JURISDICTION_VERIFICATION_WARNING,
  MOODABIDRI_LOCALITIES,
  MOODABIDRI_MUNICIPALITY,
  MOODABIDRI_PLANNING_AREA_SETTLEMENTS,
  MOODABIDRI_WARDS,
  getLocalitiesForWard,
  getLocalityById,
  getPlanningSettlementById,
} from "@/data/moodabidri";
import { evaluateJurisdiction } from "@/lib/jurisdiction";
import type { ComplaintLocation } from "@/types";
import { Button } from "@/components/ui/Button";
import { LocationPickerMap, type MapCoordinates } from "@/components/maps/LocationPickerMap";
import { CoordinateInputFields } from "@/components/maps/CoordinateInputFields";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

function distanceFromTownCenterKm(coords: MapCoordinates): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const lat1 = MOODABIDRI_MUNICIPALITY.centerCoordinates.lat;
  const lng1 = MOODABIDRI_MUNICIPALITY.centerCoordinates.lng;
  const r = 6371;
  const dLat = toRad(coords.lat - lat1);
  const dLng = toRad(coords.lng - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(coords.lat)) *
      Math.sin(dLng / 2) ** 2;
  return 2 * r * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const OUTSIDE_THRESHOLD_KM = 4.5;

export function buildComplaintLocation(params: {
  planningAreaSettlementId: string | null;
  wardNumber: number | null;
  localityReferenceId: string | null;
  landmarkOrAddress: string;
  coordinates: MapCoordinates | null;
  outsideManualFlag: boolean;
}): ComplaintLocation {
  const isOutsidePin =
    params.coordinates !== null &&
    distanceFromTownCenterKm(params.coordinates) > OUTSIDE_THRESHOLD_KM;

  const isPeripheralSettlement =
    params.planningAreaSettlementId !== null &&
    params.planningAreaSettlementId !== "lpa-moodabidri-municipal";

  const outsideVerifiedAreaFlag =
    params.outsideManualFlag || isOutsidePin || isPeripheralSettlement;

  const effectiveWard = outsideVerifiedAreaFlag ? null : params.wardNumber;
  const effectiveLocalityId = outsideVerifiedAreaFlag
    ? null
    : params.localityReferenceId;

  const evaluation = evaluateJurisdiction({
    wardNumber: effectiveWard,
    localityReferenceId: effectiveLocalityId,
    planningAreaSettlementId: params.planningAreaSettlementId,
    outsideVerifiedAreaFlag: params.outsideManualFlag || isOutsidePin,
  });

  const locality = effectiveLocalityId
    ? getLocalityById(effectiveLocalityId)
    : undefined;
  const settlement = params.planningAreaSettlementId
    ? getPlanningSettlementById(params.planningAreaSettlementId)
    : undefined;

  let localityDisplayLabel = "Moodabidri (Location pending verification)";
  if (locality) {
    localityDisplayLabel = `${locality.localityName} (${locality.wardIdentifier} — Historical reference)`;
  } else if (effectiveWard !== null) {
    localityDisplayLabel = `Ward ${effectiveWard} (Numbered identifier only)`;
  } else if (settlement && settlement.id !== "lpa-moodabidri-municipal") {
    localityDisplayLabel = `${settlement.name} (Local Planning Area)`;
  } else if (params.landmarkOrAddress.trim()) {
    localityDisplayLabel = params.landmarkOrAddress.trim();
  }

  return {
    wardNumber: effectiveWard,
    localityReferenceId: effectiveLocalityId,
    localityDisplayLabel,
    planningAreaSettlementId: params.planningAreaSettlementId,
    landmarkOrAddress: params.landmarkOrAddress.trim(),
    coordinates: params.coordinates,
    jurisdictionStatus: evaluation.status,
    jurisdictionMessage: evaluation.message,
  };
}

export function LocationSelector({
  value,
  onChange,
  onCoordinatesInvalidChange,
  error,
}: {
  readonly value: ComplaintLocation;
  readonly onChange: (next: ComplaintLocation) => void;
  readonly onCoordinatesInvalidChange?: (isInvalid: boolean) => void;
  readonly error?: string;
}) {
  const { language, t } = useInterfaceLanguage();
  const isPeripheralSettlement =
    value.planningAreaSettlementId !== null &&
    value.planningAreaSettlementId !== "lpa-moodabidri-municipal" &&
    value.planningAreaSettlementId !== "unsure-outside";

  const isOutsidePin =
    value.coordinates !== null &&
    distanceFromTownCenterKm(value.coordinates) > OUTSIDE_THRESHOLD_KM;

  const isUncertainOutsideArea =
    value.planningAreaSettlementId === "unsure-outside";

  const wardLocalities =
    value.wardNumber !== null
      ? getLocalitiesForWard(value.wardNumber)
      : MOODABIDRI_LOCALITIES;

  const showJurisdictionWarning =
    value.jurisdictionStatus !==
    "Moodabidri TMC (Historical Ward Reference)";

  const handleScopeChange = (settlementId: string) => {
    const nextSettlement = settlementId || null;
    onChange(
      buildComplaintLocation({
        planningAreaSettlementId: nextSettlement,
        wardNumber:
          nextSettlement === "lpa-moodabidri-municipal"
            ? value.wardNumber
            : null,
        localityReferenceId:
          nextSettlement === "lpa-moodabidri-municipal"
            ? value.localityReferenceId
            : null,
        landmarkOrAddress: value.landmarkOrAddress,
        coordinates: value.coordinates,
        outsideManualFlag: settlementId === "unsure-outside",
      })
    );
  };

  const handleWardChange = (rawWard: string) => {
    const nextWard = rawWard ? Number.parseInt(rawWard, 10) : null;
    const currentLocality = value.localityReferenceId
      ? getLocalityById(value.localityReferenceId)
      : undefined;
    const keepLocality =
      nextWard === null ||
      (currentLocality && currentLocality.wardNumber === nextWard)
        ? value.localityReferenceId
        : null;

    onChange(
      buildComplaintLocation({
        planningAreaSettlementId: "lpa-moodabidri-municipal",
        wardNumber: nextWard,
        localityReferenceId: keepLocality,
        landmarkOrAddress: value.landmarkOrAddress,
        coordinates: value.coordinates,
        outsideManualFlag: false,
      })
    );
  };

  const handleLocalityChange = (localityId: string) => {
    const locality = localityId ? getLocalityById(localityId) : undefined;
    onChange(
      buildComplaintLocation({
        planningAreaSettlementId: "lpa-moodabidri-municipal",
        wardNumber: locality ? locality.wardNumber : value.wardNumber,
        localityReferenceId: localityId || null,
        landmarkOrAddress: value.landmarkOrAddress,
        coordinates: value.coordinates,
        outsideManualFlag: false,
      })
    );
  };

  const handleCoordinatesChange = (coords: MapCoordinates | null) => {
    onChange(
      buildComplaintLocation({
        planningAreaSettlementId: value.planningAreaSettlementId,
        wardNumber: value.wardNumber,
        localityReferenceId: value.localityReferenceId,
        landmarkOrAddress: value.landmarkOrAddress,
        coordinates: coords,
        outsideManualFlag: isUncertainOutsideArea,
      })
    );
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="location-area-scope"
            className="block text-sm font-medium text-charcoal"
            lang={language}
          >
            <span lang={language}>{t("location.scope")}</span>
          </label>
          <select
            id="location-area-scope"
            lang={language}
            value={value.planningAreaSettlementId ?? ""}
            onChange={(event) => handleScopeChange(event.target.value)}
            className="mt-1.5 h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-charcoal"
          >
            <option value="" lang={language}>{t("location.scopePlaceholder")}</option>
            {MOODABIDRI_PLANNING_AREA_SETTLEMENTS.map((settlement) => (
              <option key={settlement.id} value={settlement.id} lang="en">
                {settlement.name}
              </option>
            ))}
            <option value="unsure-outside" lang={language}>
              {language === "kn"
                ? "ಖಚಿತವಿಲ್ಲ / ಮೂಡುಬಿದಿರೆ TMC ಪ್ರದೇಶದ ಹೊರಗೆ"
                : "Unsure / Outside Moodabidri TMC area"}
            </option>
          </select>
        </div>

        <div>
          <label
            htmlFor="location-ward"
            className="block text-sm font-medium text-charcoal"
            lang={language}
          >
            <span lang={language}>{t("location.ward")}</span>
          </label>
          <select
            id="location-ward"
            lang={language}
            disabled={
              isPeripheralSettlement || isUncertainOutsideArea || isOutsidePin
            }
            value={value.wardNumber !== null ? String(value.wardNumber) : ""}
            onChange={(event) => handleWardChange(event.target.value)}
            className="mt-1.5 h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-charcoal disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-70"
          >
            <option value="" lang={language}>
              {language === "kn"
                ? "ಖಚಿತವಿಲ್ಲ / ವಾರ್ಡ್ ನಿಯೋಜಿಸದೆ ಬಿಡಿ"
                : "Not sure / Leave ward unassigned"}
            </option>
            {MOODABIDRI_WARDS.map((ward) => (
              <option key={ward.wardNumber} value={ward.wardNumber} lang={language}>
                {language === "kn"
                  ? `${ward.identifier} (ಗಡಿ ಪರಿಶೀಲನೆ ಬಾಕಿ)`
                  : `${ward.identifier} (boundary awaiting verification)`}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="location-locality"
            className="block text-sm font-medium text-charcoal"
            lang={language}
          >
            <span lang={language}>{t("location.locality")}</span>
          </label>
          <select
            id="location-locality"
            lang={language}
            disabled={
              isPeripheralSettlement || isUncertainOutsideArea || isOutsidePin
            }
            value={value.localityReferenceId ?? ""}
            onChange={(event) => handleLocalityChange(event.target.value)}
            className="mt-1.5 h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-charcoal disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-70"
          >
            <option value="" lang={language}>
              {value.wardNumber !== null && wardLocalities.length === 0
                ? language === "kn"
                  ? `${value.wardNumber}ನೇ ವಾರ್ಡ್‌ಗೆ ಹಿಂದಿನ ಸ್ಥಳದ ಉಲ್ಲೇಖ ಲಭ್ಯವಿಲ್ಲ`
                  : `No historical locality reference supplied for Ward ${value.wardNumber}`
                : language === "kn"
                  ? "ಅನ್ವಯಿಸಿದರೆ ಹಿಂದಿನ ಸ್ಥಳದ ಉಲ್ಲೇಖ ಆಯ್ಕೆಮಾಡಿ"
                  : "Select a historical locality reference (if applicable)"}
            </option>
            {wardLocalities.map((locality) => (
              <option key={locality.id} value={locality.id} lang="en">
                {locality.localityName} ({locality.wardIdentifier})
              </option>
            ))}
          </select>
          <p className="mt-1 text-[11px] text-slate-muted" lang={language}>
            {language === "kn"
              ? "ಇವು ಹಿಂದಿನ ಪುರಸಭೆ ಕಾಮಗಾರಿಗಳ ಉಲ್ಲೇಖಗಳು ಮಾತ್ರ; ಅಧಿಕೃತ ವಾರ್ಡ್ ಹೆಸರುಗಳಲ್ಲ."
              : "Historical municipal works references only; not official ward names."}
          </p>
        </div>

        <div>
          <label
            htmlFor="location-landmark"
            className="block text-sm font-medium text-charcoal"
            lang={language}
          >
            <span lang={language}>{t("location.landmark")}</span>
          </label>
          <input
            id="location-landmark"
            type="text"
            lang={language}
            value={value.landmarkOrAddress}
            onChange={(event) =>
              onChange(
                buildComplaintLocation({
                  planningAreaSettlementId: value.planningAreaSettlementId,
                  wardNumber: value.wardNumber,
                  localityReferenceId: value.localityReferenceId,
                  landmarkOrAddress: event.target.value,
                  coordinates: value.coordinates,
                  outsideManualFlag: isUncertainOutsideArea,
                })
              )
            }
            placeholder={t("location.landmarkPlaceholder")}
            className="mt-1.5 h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-charcoal placeholder:text-slate-muted"
          />
        </div>
      </div>

      {showJurisdictionWarning ? (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-[var(--civic-warning-border)] bg-[var(--civic-warning-bg)] p-3.5 text-xs text-[var(--civic-warning-text)]"
        >
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold" lang="en">{JURISDICTION_VERIFICATION_WARNING}</p>
            <p className="mt-0.5 text-charcoal" lang={language}>
              {language === "kn"
                ? "ಈ ಸ್ಥಳದ ವ್ಯಾಪ್ತಿ ಪರಿಶೀಲನೆ ಬಾಕಿಯಿದೆ ಅಥವಾ ಪರಿಶೀಲಿತ ಮೂಡುಬಿದಿರೆ TMC ಗಡಿಯ ಹೊರಗಿರಬಹುದು. ದೃಢೀಕರಣದವರೆಗೆ ಇದನ್ನು TMC ವಾರ್ಡ್‌ಗೆ ನಿಯೋಜಿಸುವುದಿಲ್ಲ."
                : "This location is pending verification or may be outside the verified Moodabidri TMC boundary. It will not be assigned to a Moodabidri TMC ward until confirmed."}
            </p>
          </div>
        </div>
      ) : null}

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs text-slate-muted">
            <MapPin className="h-3.5 w-3.5 text-emerald-deep" aria-hidden="true" />
            <span>
              <span lang={language}>{t("location.mapHelp")}</span>
            </span>
          </div>
          {value.coordinates ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleCoordinatesChange(null)}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span lang={language}>{t("location.clearPin")}</span>
            </Button>
          ) : null}
        </div>

        <LocationPickerMap
          coordinates={value.coordinates}
          onSelectCoordinates={(coords) => handleCoordinatesChange(coords)}
        />

        <CoordinateInputFields
          coordinates={value.coordinates}
          onChange={handleCoordinatesChange}
          onValidityChange={onCoordinatesInvalidChange}
          idPrefix="location"
        />
        {value.coordinates ? (
          <p role="status" aria-live="polite" className="text-xs text-charcoal" lang={language}>
            {t("location.selectedPin")}{" "}
            <span className="font-mono font-medium" lang="en">
              {value.coordinates.lat}, {value.coordinates.lng}
            </span>
          </p>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="text-xs font-medium text-[var(--civic-danger-text)]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
