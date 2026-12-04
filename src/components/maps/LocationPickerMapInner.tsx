"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MOODABIDRI_MUNICIPALITY } from "@/data/moodabidri";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

const PIN_ICON = L.divIcon({
  className: "civicproof-map-pin",
  html: `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="36" viewBox="0 0 28 36" fill="none"><path d="M14 0C6.268 0 0 6.268 0 14c0 9.8 14 22 14 22s14-12.2 14-22C28 6.268 21.732 0 14 0Z" fill="#133c2d"/><circle cx="14" cy="14" r="5.5" fill="#f7f5ee"/></svg>`,
  iconSize: [28, 36],
  iconAnchor: [14, 36],
});

export interface MapCoordinates {
  readonly lat: number;
  readonly lng: number;
}

export default function LocationPickerMapInner({
  coordinates,
  onSelectCoordinates,
  interactive = true,
  heightClass = "h-64",
}: {
  readonly coordinates: MapCoordinates | null;
  readonly onSelectCoordinates?: (coords: MapCoordinates) => void;
  readonly interactive?: boolean;
  readonly heightClass?: string;
}) {
  const { language, t } = useInterfaceLanguage();
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const onSelectRef = useRef(onSelectCoordinates);

  useEffect(() => {
    onSelectRef.current = onSelectCoordinates;
  }, [onSelectCoordinates]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const initialCenter: [number, number] = coordinates
      ? [coordinates.lat, coordinates.lng]
      : [
          MOODABIDRI_MUNICIPALITY.centerCoordinates.lat,
          MOODABIDRI_MUNICIPALITY.centerCoordinates.lng,
        ];

    const map = L.map(el, {
      center: initialCenter,
      zoom: coordinates ? 15 : 14,
      scrollWheelZoom: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    if (interactive) {
      map.on("click", (event: L.LeafletMouseEvent) => {
        onSelectRef.current?.({
          lat: Number(event.latlng.lat.toFixed(6)),
          lng: Number(event.latlng.lng.toFixed(6)),
        });
      });
    }

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interactive]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (coordinates) {
      const latLng: [number, number] = [coordinates.lat, coordinates.lng];
      const markerLabel = t("location.mapPin");
      if (!markerRef.current) {
        markerRef.current = L.marker(latLng, {
          icon: PIN_ICON,
          alt: markerLabel,
          title: markerLabel,
        }).addTo(map);
      } else {
        markerRef.current.setLatLng(latLng);
        markerRef.current.options.alt = markerLabel;
        markerRef.current.options.title = markerLabel;
        markerRef.current.getElement()?.setAttribute("aria-label", markerLabel);
        markerRef.current.getElement()?.setAttribute("title", markerLabel);
      }
      map.panTo(latLng, { animate: true });
    } else if (markerRef.current) {
      markerRef.current.remove();
      markerRef.current = null;
    }
  }, [coordinates, t]);

  return (
    <div
      ref={containerRef}
      role={interactive ? "region" : "img"}
      aria-label={
        interactive
          ? t("location.mapInteractive")
          : t("location.mapStatic")
      }
      lang={language}
      className={`w-full overflow-hidden rounded-xl border border-border bg-surface-muted ${heightClass}`}
    />
  );
}
