"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Loader2,
  LocateFixed,
  MapPin,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  X,
} from "lucide-react";
import {
  INDIAN_STATES,
  getDistrictsForState,
  getMunicipalitiesForDistrict,
} from "@/data/india-locations";
import {
  evaluateJurisdiction,
  isJurisdictionVerified,
  JURISDICTION_VERIFICATION_WARNING,
} from "@/lib/jurisdiction";
import { apiClient, type PlaceSearchResult } from "@/services/apiClient";
import type { ComplaintLocation } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { LocationPickerMap, type MapCoordinates } from "@/components/maps/LocationPickerMap";
import { CoordinateInputFields } from "@/components/maps/CoordinateInputFields";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

type LocationSource = "gps" | "search" | "map" | "manual";

const GEOCODE_DEBOUNCE_MS = 350;
const POOR_GPS_ACCURACY_METERS = 100;

export function buildComplaintLocation(params: {
  planningAreaSettlementId: string | null;
  wardNumber: number | null;
  localityReferenceId: string | null;
  landmarkOrAddress: string;
  address?: string | null;
  coordinates: MapCoordinates | null;
  outsideManualFlag: boolean;
  stateId: string | null;
  districtId: string | null;
  municipalityId: string | null;
}): ComplaintLocation {
  const outsideVerifiedAreaFlag = params.outsideManualFlag;

  const effectiveWard = outsideVerifiedAreaFlag ? null : params.wardNumber;
  const effectiveLocalityId = outsideVerifiedAreaFlag
    ? null
    : params.localityReferenceId;

  const evaluation = evaluateJurisdiction({
    wardNumber: effectiveWard,
    localityReferenceId: effectiveLocalityId,
    planningAreaSettlementId: params.planningAreaSettlementId,
    stateId: params.stateId,
    districtId: params.districtId,
    municipalityId: params.municipalityId,
    outsideVerifiedAreaFlag: params.outsideManualFlag,
  });

  const trimmedLandmark = params.landmarkOrAddress.trim();
  const trimmedAddress = params.address?.trim() || null;

  let localityDisplayLabel = "Location pending verification";
  if (trimmedLandmark) {
    localityDisplayLabel = trimmedLandmark;
  } else if (trimmedAddress) {
    localityDisplayLabel = trimmedAddress;
  }

  return {
    wardNumber: effectiveWard,
    localityReferenceId: effectiveLocalityId,
    localityDisplayLabel,
    planningAreaSettlementId: params.planningAreaSettlementId,
    landmarkOrAddress: trimmedLandmark,
    address: trimmedAddress,
    coordinates: params.coordinates,
    jurisdictionStatus: evaluation.status,
    jurisdictionMessage: evaluation.message,
    stateId: params.stateId,
    districtId: params.districtId,
    municipalityId: params.municipalityId,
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
  const { language, t, text } = useInterfaceLanguage();
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [gpsAccuracyMeters, setGpsAccuracyMeters] = useState<number | null>(null);
  const [locationSource, setLocationSource] = useState<LocationSource | null>(null);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [isApproximateAddress, setIsApproximateAddress] = useState(false);
  const [geocodeNotice, setGeocodeNotice] = useState<{
    readonly message: string;
    readonly canRetry: boolean;
  } | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchingPlaces, setIsSearchingPlaces] = useState(false);
  const [searchResults, setSearchResults] = useState<readonly PlaceSearchResult[] | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);

  const [selectedStateId, setSelectedStateId] = useState<string | null>(value.stateId ?? null);
  const [selectedDistrictId, setSelectedDistrictId] = useState<string | null>(value.districtId ?? null);
  const [selectedMunicipalityId, setSelectedMunicipalityId] = useState<string | null>(value.municipalityId ?? null);

  const latestValueRef = useRef(value);
  const onChangeRef = useRef(onChange);
  const hasManualLandmarkRef = useRef(false);
  const geocodeTimerRef = useRef<number | null>(null);
  const geocodeRequestIdRef = useRef(0);
  const searchRequestIdRef = useRef(0);

  useEffect(() => {
    latestValueRef.current = value;
  }, [value]);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    return () => {
      if (geocodeTimerRef.current !== null) {
        window.clearTimeout(geocodeTimerRef.current);
      }
      geocodeRequestIdRef.current += 1;
      searchRequestIdRef.current += 1;
    };
  }, []);

  const stateOptions = INDIAN_STATES;
  const districtOptions =
    selectedStateId ? getDistrictsForState(selectedStateId) : [];
  const municipalityOptions =
    selectedDistrictId ? getMunicipalitiesForDistrict(selectedDistrictId) : [];

  const showJurisdictionWarning =
    !isJurisdictionVerified(value.jurisdictionStatus);

  const runReverseGeocode = useCallback(
    async (coords: MapCoordinates) => {
      const requestId = ++geocodeRequestIdRef.current;
      setIsGeocoding(true);
      setGeocodeNotice(null);
      setIsApproximateAddress(false);

      try {
        const result = await apiClient.reverseGeocode(
          coords.lat,
          coords.lng,
          language
        );
        if (requestId !== geocodeRequestIdRef.current) return;

        const current = latestValueRef.current;
        if (!current.coordinates) return;

        const nextAddress = result.address?.trim() || null;
        const shouldAutofillLandmark =
          Boolean(nextAddress) &&
          (!hasManualLandmarkRef.current || !current.landmarkOrAddress.trim());

        setIsApproximateAddress(Boolean(result.isApproximate));

        onChangeRef.current(
          buildComplaintLocation({
            planningAreaSettlementId: current.planningAreaSettlementId,
            wardNumber: current.wardNumber,
            localityReferenceId: current.localityReferenceId,
            landmarkOrAddress: shouldAutofillLandmark
              ? (nextAddress ?? "")
              : current.landmarkOrAddress,
            address: nextAddress,
            coordinates: current.coordinates,
            outsideManualFlag:
              current.planningAreaSettlementId === "unsure-outside",
            stateId: selectedStateId,
            districtId: selectedDistrictId,
            municipalityId: selectedMunicipalityId,
          })
        );

        if (!nextAddress) {
          setGeocodeNotice({
            message: t("location.noAddressFound"),
            canRetry: false,
          });
        }
      } catch {
        if (requestId !== geocodeRequestIdRef.current) return;
        setGeocodeNotice({
          message: t("location.errorOfflineAddress"),
          canRetry: true,
        });
      } finally {
        if (requestId === geocodeRequestIdRef.current) {
          setIsGeocoding(false);
        }
      }
    },
    [language, t, selectedStateId, selectedDistrictId, selectedMunicipalityId]
  );

  const scheduleReverseGeocode = useCallback(
    (coords: MapCoordinates, immediate = false) => {
      if (geocodeTimerRef.current !== null) {
        window.clearTimeout(geocodeTimerRef.current);
        geocodeTimerRef.current = null;
      }
      if (immediate) {
        void runReverseGeocode(coords);
        return;
      }
      geocodeTimerRef.current = window.setTimeout(() => {
        geocodeTimerRef.current = null;
        void runReverseGeocode(coords);
      }, GEOCODE_DEBOUNCE_MS);
    },
    [runReverseGeocode]
  );

  const handleStateChange = (stateId: string) => {
    setSelectedStateId(stateId);
    setSelectedDistrictId(null);
    setSelectedMunicipalityId(null);
    onChange(
      buildComplaintLocation({
        planningAreaSettlementId: value.planningAreaSettlementId,
        wardNumber: value.wardNumber,
        localityReferenceId: value.localityReferenceId,
        landmarkOrAddress: value.landmarkOrAddress,
        address: value.address,
        coordinates: value.coordinates,
        outsideManualFlag: value.planningAreaSettlementId === "unsure-outside",
        stateId,
        districtId: null,
        municipalityId: null,
      })
    );
  };

  const handleDistrictChange = (districtId: string) => {
    setSelectedDistrictId(districtId);
    setSelectedMunicipalityId(null);
    onChange(
      buildComplaintLocation({
        planningAreaSettlementId: value.planningAreaSettlementId,
        wardNumber: value.wardNumber,
        localityReferenceId: value.localityReferenceId,
        landmarkOrAddress: value.landmarkOrAddress,
        address: value.address,
        coordinates: value.coordinates,
        outsideManualFlag: value.planningAreaSettlementId === "unsure-outside",
        stateId: selectedStateId,
        districtId: selectedDistrictId,
        municipalityId: null,
      })
    );
  };

  const handleMunicipalityChange = (municipalityId: string) => {
    setSelectedMunicipalityId(municipalityId);
    onChange(
      buildComplaintLocation({
        planningAreaSettlementId: null,
        wardNumber: null,
        localityReferenceId: null,
        landmarkOrAddress: value.landmarkOrAddress,
        address: value.address,
        coordinates: value.coordinates,
        outsideManualFlag: false,
        stateId: selectedStateId,
        districtId: selectedDistrictId,
        municipalityId,
      })
    );
  };

  const handleCoordinatesChange = (
    coords: MapCoordinates | null,
    source: LocationSource = "map",
    immediateGeocode = false
  ) => {
    setGpsError(null);
    setGpsAccuracyMeters(null);
    if (!coords) {
      if (geocodeTimerRef.current !== null) {
        window.clearTimeout(geocodeTimerRef.current);
        geocodeTimerRef.current = null;
      }
      geocodeRequestIdRef.current += 1;
      setIsGeocoding(false);
      setIsApproximateAddress(false);
      setGeocodeNotice(null);
      setLocationSource(null);

      onChange(
        buildComplaintLocation({
          planningAreaSettlementId: value.planningAreaSettlementId,
          wardNumber: value.wardNumber,
          localityReferenceId: value.localityReferenceId,
          landmarkOrAddress: hasManualLandmarkRef.current
            ? value.landmarkOrAddress
            : "",
          address: null,
          coordinates: null,
          outsideManualFlag: false,
          stateId: selectedStateId,
          districtId: selectedDistrictId,
          municipalityId: selectedMunicipalityId,
        })
      );
      return;
    }

    setLocationSource(source);
    onChange(
      buildComplaintLocation({
        planningAreaSettlementId: value.planningAreaSettlementId,
        wardNumber: value.wardNumber,
        localityReferenceId: value.localityReferenceId,
        landmarkOrAddress: value.landmarkOrAddress,
        address: value.address,
        coordinates: coords,
        outsideManualFlag: false,
        stateId: selectedStateId,
        districtId: selectedDistrictId,
        municipalityId: selectedMunicipalityId,
      })
    );
    scheduleReverseGeocode(coords, immediateGeocode);
  };

  const handleUseCurrentLocation = () => {
    setGpsError(null);
    if (
      typeof navigator === "undefined" ||
      !("geolocation" in navigator) ||
      typeof navigator.geolocation.getCurrentPosition !== "function"
    ) {
      setGpsError(t("location.errorUnavailable"));
      return;
    }

    setIsDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsDetectingLocation(false);
        const coords: MapCoordinates = {
          lat: Number(position.coords.latitude.toFixed(6)),
          lng: Number(position.coords.longitude.toFixed(6)),
        };
        const accuracy = Number.isFinite(position.coords.accuracy)
          ? Math.round(position.coords.accuracy)
          : null;
        setGpsAccuracyMeters(accuracy);
        setLocationSource("gps");
        setSearchResults(null);

        const current = latestValueRef.current;
        onChangeRef.current(
          buildComplaintLocation({
            planningAreaSettlementId: current.planningAreaSettlementId,
            wardNumber: current.wardNumber,
            localityReferenceId: current.localityReferenceId,
            landmarkOrAddress: current.landmarkOrAddress,
            address: current.address,
            coordinates: coords,
            outsideManualFlag: false,
            stateId: selectedStateId,
            districtId: selectedDistrictId,
            municipalityId: selectedMunicipalityId,
          })
        );
        scheduleReverseGeocode(coords, true);
      },
      (geoError) => {
        setIsDetectingLocation(false);
        if (geoError.code === geoError.PERMISSION_DENIED) {
          setGpsError(t("location.errorDenied"));
        } else if (geoError.code === geoError.POSITION_UNAVAILABLE) {
          setGpsError(t("location.errorUnavailable"));
        } else if (geoError.code === geoError.TIMEOUT) {
          setGpsError(t("location.errorTimeout"));
        } else {
          setGpsError(t("location.errorGeneric"));
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 0,
      }
    );
  };

  const handleSearchPlaces = async () => {
    const trimmed = searchQuery.trim();
    setSearchError(null);
    if (trimmed.length < 2) {
      setSearchError(t("location.searchMinChars"));
      setSearchResults(null);
      return;
    }

    const requestId = ++searchRequestIdRef.current;
    setIsSearchingPlaces(true);
    try {
      const response = await apiClient.searchPlaces(trimmed, language);
      if (requestId !== searchRequestIdRef.current) return;
      setSearchResults(response.results);
    } catch {
      if (requestId !== searchRequestIdRef.current) return;
      setSearchError(t("location.searchError"));
      setSearchResults(null);
    } finally {
      if (requestId === searchRequestIdRef.current) {
        setIsSearchingPlaces(false);
      }
    }
  };

  const handleSelectSearchResult = (result: PlaceSearchResult) => {
    if (geocodeTimerRef.current !== null) {
      window.clearTimeout(geocodeTimerRef.current);
      geocodeTimerRef.current = null;
    }
    geocodeRequestIdRef.current += 1;

    const coords: MapCoordinates = {
      lat: Number(result.lat.toFixed(6)),
      lng: Number(result.lng.toFixed(6)),
    };
    const nextAddress = (result.address || result.displayName || result.name).trim();

    setGpsError(null);
    setGpsAccuracyMeters(null);
    setGeocodeNotice(null);
    setIsGeocoding(false);
    setIsApproximateAddress(false);
    setLocationSource("search");
    setSearchResults(null);

    onChange(
      buildComplaintLocation({
        planningAreaSettlementId: value.planningAreaSettlementId,
        wardNumber: value.wardNumber,
        localityReferenceId: value.localityReferenceId,
        landmarkOrAddress:
          !hasManualLandmarkRef.current || !value.landmarkOrAddress.trim()
            ? nextAddress
            : value.landmarkOrAddress,
        address: nextAddress,
        coordinates: coords,
        outsideManualFlag: false,
        stateId: selectedStateId,
        districtId: selectedDistrictId,
        municipalityId: selectedMunicipalityId,
      })
    );
  };

  const sourceBadgeLabel =
    locationSource === "gps"
      ? t("location.sourceGps")
      : locationSource === "search"
        ? t("location.sourceSearch")
        : locationSource === "map"
          ? t("location.sourceMap")
          : locationSource === "manual"
            ? t("location.sourceManual")
            : null;

  const isPoorGpsAccuracy =
    locationSource === "gps" &&
    gpsAccuracyMeters !== null &&
    gpsAccuracyMeters > POOR_GPS_ACCURACY_METERS;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-ivory p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="md"
            onClick={handleUseCurrentLocation}
            disabled={isDetectingLocation}
          >
            {isDetectingLocation ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <LocateFixed className="h-4 w-4" aria-hidden="true" />
            )}
            <span lang={language}>
              {isDetectingLocation
                ? t("location.detecting")
                : t("location.useCurrent")}
            </span>
          </Button>

          {isGeocoding ? (
            <span
              role="status"
              aria-live="polite"
              className="inline-flex items-center gap-1.5 text-xs text-slate-muted"
              lang={language}
            >
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              {t("location.geocoding")}
            </span>
          ) : null}

          {sourceBadgeLabel && value.coordinates ? (
            <Badge tone={isPoorGpsAccuracy ? "warning" : "emerald"}>
              <span lang={language}>{sourceBadgeLabel}</span>
            </Badge>
          ) : null}
        </div>

        {value.coordinates ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => handleCoordinatesChange(null)}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span lang={language}>{t("location.clearPin")}</span>
          </Button>
        ) : null}
      </div>

      {gpsError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[var(--civic-warning-border)] bg-[var(--civic-warning-bg)] p-3.5 text-xs text-[var(--civic-warning-text)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p lang={language}>{gpsError}</p>
        </div>
      ) : null}

      {isPoorGpsAccuracy ? (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-2.5 rounded-xl border border-[var(--civic-warning-border)] bg-[var(--civic-warning-bg)] p-3.5 text-xs text-[var(--civic-warning-text)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold" lang={language}>
              {t("location.gpsAccuracy")} ± {gpsAccuracyMeters}{" "}
              {t("location.metersUnit")}
            </p>
            <p className="text-charcoal" lang={language}>
              {t("location.poorAccuracyWarning")}
            </p>
          </div>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label
            htmlFor="location-state"
            className="block text-sm font-medium text-charcoal"
            lang={language}
          >
            <span lang={language}>{t("location.state")}</span>
          </label>
          <select
            id="location-state"
            lang={language}
            value={selectedStateId ?? ""}
            onChange={(event) => handleStateChange(event.target.value)}
            className="mt-1.5 h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-charcoal"
          >
            <option value="" lang={language}>
              {t("location.statePlaceholder")}
            </option>
            {stateOptions.map((state) => (
              <option key={state.id} value={state.id} lang={language}>
                {text(state.name)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor="location-district"
            className="block text-sm font-medium text-charcoal"
            lang={language}
          >
            <span lang={language}>{t("location.district")}</span>
          </label>
          <select
            id="location-district"
            lang={language}
            disabled={!selectedStateId}
            value={selectedDistrictId ?? ""}
            onChange={(event) => handleDistrictChange(event.target.value)}
            className="mt-1.5 h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-charcoal disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-70"
          >
            <option value="" lang={language}>
              {t("location.districtPlaceholder")}
            </option>
            {districtOptions.map((district) => (
              <option key={district.id} value={district.id} lang={language}>
                {text(district.name)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor="location-municipality"
            className="block text-sm font-medium text-charcoal"
            lang={language}
          >
            <span lang={language}>{t("location.municipality")}</span>
          </label>
          <select
            id="location-municipality"
            lang={language}
            disabled={!selectedDistrictId}
            value={selectedMunicipalityId ?? ""}
            onChange={(event) => handleMunicipalityChange(event.target.value)}
            className="mt-1.5 h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-charcoal disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-70"
          >
            <option value="" lang={language}>
              {t("location.municipalityPlaceholder")}
            </option>
            {municipalityOptions.map((municipality) => (
              <option key={municipality.id} value={municipality.id} lang={language}>
                {text(municipality.name)}
              </option>
            ))}
          </select>
        </div>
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
          maxLength={300}
          value={value.landmarkOrAddress}
          onChange={(event) => {
            const nextVal = event.target.value;
            hasManualLandmarkRef.current = nextVal.trim().length > 0;
            onChange(
              buildComplaintLocation({
                planningAreaSettlementId: value.planningAreaSettlementId,
                wardNumber: value.wardNumber,
                localityReferenceId: value.localityReferenceId,
                landmarkOrAddress: nextVal,
                address: value.address,
                coordinates: value.coordinates,
                outsideManualFlag: false,
                stateId: selectedStateId,
                districtId: selectedDistrictId,
                municipalityId: selectedMunicipalityId,
              })
            );
          }}
          placeholder={t("location.landmarkPlaceholder")}
          className="mt-1.5 h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-charcoal placeholder:text-slate-muted"
        />
      </div>

      {value.address ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-emerald-deep/25 bg-emerald-soft/60 p-3.5 text-xs"
        >
          <p className="font-semibold text-forest" lang={language}>
            {t("location.detectedAddress")}
          </p>
          <p className="mt-1 text-charcoal">{value.address}</p>
          <p className="mt-1 text-[11px] text-slate-muted" lang={language}>
            {isApproximateAddress
              ? t("location.approximateAddressNote")
              : t("location.detectedAddressHelp")}{" "}
            {t("location.addressAttribution")}
          </p>
        </div>
      ) : null}

      {geocodeNotice ? (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--civic-warning-border)] bg-[var(--civic-warning-bg)] p-3 text-xs text-[var(--civic-warning-text)]"
        >
          <p lang={language}>{geocodeNotice.message}</p>
          {geocodeNotice.canRetry && value.coordinates ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                if (value.coordinates) {
                  scheduleReverseGeocode(value.coordinates, true);
                }
              }}
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span lang={language}>{t("location.retryAddress")}</span>
            </Button>
          ) : null}
        </div>
      ) : null}

      {showJurisdictionWarning ? (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-[var(--civic-warning-border)] bg-[var(--civic-warning-bg)] p-3.5 text-xs text-[var(--civic-warning-text)]"
        >
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold" lang={language}>{text(JURISDICTION_VERIFICATION_WARNING)}</p>
            <p className="mt-0.5 text-charcoal" lang={language}>
              {text("This location requires jurisdiction verification before it can be assigned to a local authority.")}
            </p>
          </div>
        </div>
      ) : null}

      <div className="space-y-3 rounded-xl border border-border-subtle bg-ivory p-3.5">
        <div>
          <label
            htmlFor="location-place-search"
            className="block text-sm font-medium text-charcoal"
            lang={language}
          >
            {t("location.searchLabel")}
          </label>
          <div className="mt-1.5 flex flex-wrap gap-2">
            <div className="relative min-w-0 flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-muted"
                aria-hidden="true"
              />
              <input
                id="location-place-search"
                type="text"
                lang={language}
                value={searchQuery}
                maxLength={200}
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                  if (searchError) setSearchError(null);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    void handleSearchPlaces();
                  }
                }}
                placeholder={t("location.searchPlaceholder")}
                className="h-11 w-full rounded-lg border border-border bg-surface pl-9 pr-9 text-sm text-charcoal placeholder:text-slate-muted"
              />
              {searchQuery ? (
                <button
                  type="button"
                  aria-label={text("Clear filters")}
                  onClick={() => {
                    setSearchQuery("");
                    setSearchResults(null);
                    setSearchError(null);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-muted hover:bg-surface-muted hover:text-charcoal"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => void handleSearchPlaces()}
              disabled={isSearchingPlaces}
            >
              {isSearchingPlaces ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Search className="h-4 w-4" aria-hidden="true" />
              )}
              <span lang={language}>
                {isSearchingPlaces
                  ? t("location.searching")
                  : t("location.searchButton")}
              </span>
            </Button>
          </div>
        </div>

        {searchError ? (
          <p role="alert" className="text-xs font-medium text-[var(--civic-danger-text)]" lang={language}>
            {searchError}
          </p>
        ) : null}

        {searchResults !== null ? (
          searchResults.length === 0 ? (
            <p role="status" className="text-xs text-slate-muted" lang={language}>
              {t("location.searchNoResults")}
            </p>
          ) : (
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-charcoal" lang={language}>
                {t("location.searchResultsTitle")}
              </p>
              <ul className="max-h-56 divide-y divide-border-subtle overflow-y-auto rounded-lg border border-border bg-surface">
                {searchResults.map((result) => (
                  <li key={result.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectSearchResult(result)}
                      className="flex w-full items-start justify-between gap-3 px-3 py-2.5 text-left text-xs transition-colors hover:bg-emerald-soft/60"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-charcoal">{result.name}</p>
                        <p className="mt-0.5 truncate text-slate-muted">
                          {result.address}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-[11px] text-slate-muted">
                        {result.lat.toFixed(5)}, {result.lng.toFixed(5)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )
        ) : null}
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs text-slate-muted">
            <MapPin className="h-3.5 w-3.5 text-emerald-deep" aria-hidden="true" />
            <span>
              <span lang={language}>{t("location.mapHelp")}</span>
            </span>
          </div>
        </div>

        <LocationPickerMap
          coordinates={value.coordinates}
          accuracyMeters={locationSource === "gps" ? gpsAccuracyMeters : null}
          onSelectCoordinates={(coords) =>
            handleCoordinatesChange(coords, "map", true)
          }
        />

        <CoordinateInputFields
          coordinates={value.coordinates}
          onChange={(coords) => handleCoordinatesChange(coords, "manual", false)}
          onValidityChange={onCoordinatesInvalidChange}
          idPrefix="location"
        />
        {value.coordinates ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-charcoal">
            <p role="status" aria-live="polite" lang={language}>
              {t("location.selectedPin")}{" "}
              <span className="font-mono font-medium" lang="en">
                {value.coordinates.lat}, {value.coordinates.lng}
              </span>
            </p>
            {locationSource === "gps" && gpsAccuracyMeters !== null ? (
              <p className="text-slate-muted" lang={language}>
                {t("location.gpsAccuracy")}{" "}
                <span className="font-mono font-medium text-charcoal" lang="en">
                  ± {gpsAccuracyMeters}
                </span>{" "}
                {t("location.metersUnit")}
              </p>
            ) : null}
          </div>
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
