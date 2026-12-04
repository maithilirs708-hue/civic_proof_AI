"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MOODABIDRI_MUNICIPALITY } from "@/data/moodabidri";
import type { ComplaintStatus } from "@/types";

export interface CivicPulseMapPoint {
  readonly id: string;
  readonly category: string;
  readonly status: ComplaintStatus;
  readonly locality: string;
  readonly coordinates: {
    readonly lat: number;
    readonly lng: number;
  };
}

function popupContent(
  count: number,
  points: readonly CivicPulseMapPoint[]
): HTMLElement {
  const container = L.DomUtil.create("div", "civic-pulse-popup");
  const heading = L.DomUtil.create("strong", "", container);
  heading.textContent = `${count} synthetic demo report${count === 1 ? "" : "s"}`;
  const list = L.DomUtil.create("ul", "", container);
  list.style.margin = "6px 0 0";
  list.style.paddingLeft = "18px";

  points.slice(0, 5).forEach((point) => {
    const item = L.DomUtil.create("li", "", list);
    item.textContent = `${point.category} · ${point.status} · ${point.locality}`;
  });
  if (points.length > 5) {
    const more = L.DomUtil.create("li", "", list);
    more.textContent = `${points.length - 5} additional reports at this point`;
  }
  return container;
}

export function CivicPulseMap({
  points,
}: {
  readonly points: readonly CivicPulseMapPoint[];
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    const element = containerRef.current;
    if (!element || mapRef.current) return;

    const map = L.map(element, {
      center: [
        MOODABIDRI_MUNICIPALITY.centerCoordinates.lat,
        MOODABIDRI_MUNICIPALITY.centerCoordinates.lng,
      ],
      zoom: 13,
      scrollWheelZoom: false,
    });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);
    const layer = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerRef.current = layer;

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    layer.clearLayers();

    const grouped = new Map<string, CivicPulseMapPoint[]>();
    points.forEach((point) => {
      const { lat, lng } = point.coordinates;
      if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lng) ||
        Math.abs(lat) > 90 ||
        Math.abs(lng) > 180
      ) {
        return;
      }
      const key = `${lat},${lng}`;
      const existing = grouped.get(key) ?? [];
      grouped.set(key, [...existing, point]);
    });

    grouped.forEach((group) => {
      const firstPoint = group[0];
      const color =
        firstPoint.status === "Resolved"
          ? "#1e6b4d"
          : firstPoint.status === "Reopened"
            ? "#8b2626"
            : "#854d0e";
      L.circleMarker(
        [firstPoint.coordinates.lat, firstPoint.coordinates.lng],
        {
          radius: Math.min(7 + group.length, 14),
          color,
          fillColor: color,
          fillOpacity: 0.72,
          weight: 2,
        }
      )
        .bindPopup(popupContent(group.length, group), { maxWidth: 280 })
        .addTo(layer);
    });
  }, [points]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label="CivicPulse map showing synthetic complaint locations with available coordinates"
      className="h-80 w-full rounded-xl border border-border bg-surface-muted sm:h-96"
      style={{ contain: "paint", overflow: "clip" }}
    />
  );
}
