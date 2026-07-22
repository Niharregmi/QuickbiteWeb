"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
// Leaflet's CSS is imported globally in app/globals.css instead of here --
// importing it inside a next/dynamic(ssr:false) component was unreliable
// under Turbopack's chunk splitting and left the map container unstyled
// (invisible/zero-height tiles).

export interface LiveMapMarker {
  lat: number;
  lng: number;
  label: string;
  color: string;
}

// A free, no-API-key map (Leaflet + OpenStreetMap tiles) -- unlike Google
// Maps, OSM tiles need no key/billing account, which is what the previous
// placeholder was blocked on. Markers are plain colored divIcons rather than
// Leaflet's default marker images, since those default image URLs break
// under Next.js/webpack bundling.
export default function LiveMap({ markers }: { markers: LiveMapMarker[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerLayerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, { zoomControl: true }).setView([27.7172, 85.324], 14);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);
    mapRef.current = map;
    markerLayerRef.current = L.layerGroup().addTo(map);

    // The container's final size (from the flex layout) isn't guaranteed to
    // be settled on the same tick Leaflet measures it, which can leave tiles
    // rendered at a stale (often zero) size. Re-measuring shortly after mount
    // fixes that without needing a ResizeObserver for this simple case.
    const resizeTimer = setTimeout(() => map.invalidateSize(), 100);

    return () => {
      clearTimeout(resizeTimer);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = markerLayerRef.current;
    if (!map || !layer || markers.length === 0) return;

    layer.clearLayers();
    const bounds = L.latLngBounds(markers.map((m) => [m.lat, m.lng] as [number, number]));

    for (const m of markers) {
      const icon = L.divIcon({
        className: "",
        html: `<div style="background:${m.color};width:16px;height:16px;border-radius:9999px;border:3px solid white;box-shadow:0 1px 4px rgba(0,0,0,0.4)"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });
      L.marker([m.lat, m.lng], { icon }).bindTooltip(m.label, { permanent: false }).addTo(layer);
    }

    if (markers.length > 1) {
      L.polyline(
        markers.map((m) => [m.lat, m.lng] as [number, number]),
        { color: "#FFB800", weight: 3, dashArray: "6 8" }
      ).addTo(layer);
      map.fitBounds(bounds, { padding: [48, 48] });
    } else {
      map.setView(bounds.getCenter(), 15);
    }
  }, [markers]);

  return <div ref={containerRef} className="h-full w-full min-h-80" />;
}
