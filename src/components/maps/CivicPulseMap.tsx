"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MOODABIDRI_MUNICIPALITY } from "@/data/moodabidri";
import {
  isValidCoordinate,
  SPATIAL_CLUSTER_RADIUS_METERS,
  type SpatialCluster,
} from "@/lib/geospatialAnalytics";
import type { ComplaintStatus } from "@/types";
import { useInterfaceLanguage } from "@/services/interfaceLanguage";

export interface CivicPulseMapPoint {
  readonly id: string;
  readonly category: string;
  readonly status: ComplaintStatus;
  readonly locality: string;
  readonly jurisdictionCaution: string;
  readonly coordinates: {
    readonly lat: number;
    readonly lng: number;
  };
}

function popupContent(
  points: readonly CivicPulseMapPoint[],
  isProximityCluster: boolean,
  language: "en" | "kn",
  text: (value: string) => string
): HTMLElement {
  const container = L.DomUtil.create("div", "civic-pulse-popup");
  container.lang = language;
  const heading = L.DomUtil.create("strong", "", container);
  heading.textContent = isProximityCluster
    ? `${text("Potential proximity cluster")} · ${points.length} ${text("reports")}`
    : `${points.length} ${text(points.length === 1 ? "report" : "reports")} ${text("at the same supplied point")}`;
  const explanation = L.DomUtil.create("p", "", container);
  explanation.style.margin = "6px 0";
  explanation.textContent = isProximityCluster
    ? text(`Reports are grouped within ${SPATIAL_CLUSTER_RADIUS_METERS} m of an actual supplied complaint coordinate. The highlighted pin is a submitted location, not an inferred centroid or boundary.`)
    : text("This marker uses the coordinate supplied with the complaint; it does not verify the address or jurisdiction.");
  const list = L.DomUtil.create("ul", "", container);
  list.style.margin = "6px 0 0";
  list.style.paddingLeft = "18px";

  points.slice(0, 5).forEach((point) => {
    const item = L.DomUtil.create("li", "", list);
    item.textContent = `${text(point.category)} · ${text(point.status)} · ${text(point.locality)} · ${text(point.jurisdictionCaution)}`;
  });
  if (points.length > 5) {
    const more = L.DomUtil.create("li", "", list);
    more.textContent = text(`${points.length - 5} additional reports in this group`);
  }
  return container;
}

export function CivicPulseMap({
  points,
  clusters,
}: {
  readonly points: readonly CivicPulseMapPoint[];
  readonly clusters: readonly SpatialCluster<CivicPulseMapPoint>[];
}) {
  const { language, text } = useInterfaceLanguage();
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

    const validPoints = points.filter((point) =>
      isValidCoordinate(point.coordinates)
    );
    const grouped = new Map<string, CivicPulseMapPoint[]>();
    validPoints.forEach((point) => {
      const { lat, lng } = point.coordinates;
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
        .bindPopup(popupContent(group, false, language, text), { maxWidth: 320 })
        .addTo(layer);
    });

    clusters.forEach((cluster) => {
      L.circleMarker(
        [cluster.anchor.coordinates.lat, cluster.anchor.coordinates.lng],
        {
          radius: Math.min(12 + cluster.points.length * 2, 22),
          color: "#b45309",
          fillColor: "#f59e0b",
          fillOpacity: 0.18,
          weight: 3,
        }
      )
        .bindPopup(popupContent(cluster.points, true, language, text), { maxWidth: 360 })
        .addTo(layer);
    });

    if (validPoints.length > 1) {
      mapRef.current?.fitBounds(
        L.latLngBounds(
          validPoints.map((point) =>
            L.latLng(point.coordinates.lat, point.coordinates.lng)
          )
        ),
        { padding: [24, 24], maxZoom: 15 }
      );
    } else if (validPoints.length === 1) {
      mapRef.current?.setView(
        [validPoints[0].coordinates.lat, validPoints[0].coordinates.lng],
        15
      );
    }
  }, [clusters, language, points, text]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={text("CivicPulse map showing supplied complaint coordinates and proximity clusters without jurisdiction boundaries")}
      lang={language}
      className="h-80 w-full rounded-xl border border-border bg-surface-muted sm:h-96"
      style={{ contain: "paint", overflow: "clip" }}
    />
  );
}
