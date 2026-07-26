"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useParams, useRouter } from "next/navigation";
import { getOrderById, updateOrderLocation, type Order } from "@/lib/api/orders";
import type { LiveMapMarker } from "@/app/components/LiveMap";
import PageTransition from "@/app/components/motion/PageTransition";
import { ArrowLeft, Navigation, Store, MapPin } from "lucide-react";

// Leaflet touches `window`/`document` at import time, so it can only ever run
// client-side -- ssr: false keeps it out of the server render entirely.
const LiveMap = dynamic(() => import("@/app/components/LiveMap"), { ssr: false });

// Same adaptive-precision band table as the restaurant-details GPS card.
// Browsers can't throttle the actual GPS chip's polling rate the way
// Geolocator does, so we replicate the *behavior* instead: only push a new
// fix to the backend once the customer has moved past the current band's
// threshold, rather than on every watchPosition tick.
const BANDS = [
  { min: 10000, meters: 500 },
  { min: 2000, meters: 150 },
  { min: 500, meters: 40 },
  { min: 0, meters: 10 },
];

function haversineMeters(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function OrderTrackingPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [locationUnavailable, setLocationUnavailable] = useState(false);
  const [customerPos, setCustomerPos] = useState<{ lat: number; lng: number } | null>(null);
  const [distanceMeters, setDistanceMeters] = useState<number | null>(null);
  const lastPushedPos = useRef<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    getOrderById(id).then((res) => setOrder(res.data));
  }, [id]);

  useEffect(() => {
    if (!order?.restaurantLocation) return;
    if (!navigator.geolocation) {
      setPermissionDenied(true);
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setCustomerPos({ lat: latitude, lng: longitude });
        setLocationUnavailable(false);

        const d = haversineMeters(
          latitude,
          longitude,
          order.restaurantLocation.latitude,
          order.restaurantLocation.longitude
        );
        setDistanceMeters(d);

        const band = BANDS.find((b) => d >= b.min) ?? BANDS[BANDS.length - 1];
        const last = lastPushedPos.current;
        const movedEnough = !last || haversineMeters(last.lat, last.lng, latitude, longitude) >= band.meters;

        if (movedEnough) {
          lastPushedPos.current = { lat: latitude, lng: longitude };
          updateOrderLocation(id, latitude, longitude)
            .then((res) => {
              setOrder((prev) => (prev ? { ...prev, status: res.data.status, distanceMeters: res.data.distanceMeters } : prev));
            })
            .catch(() => {
              // Silently swallowed, matching quickdine's exact behavior --
              // tracking just keeps trying on the next fix.
            });
        }
      },
      (err) => {
        // PERMISSION_DENIED (1) is a real dead end -- surface it distinctly.
        // POSITION_UNAVAILABLE/TIMEOUT (2/3) are common on desktops without
        // real GPS hardware (Wi-Fi/IP-based location can be slow or briefly
        // fail); watchPosition keeps retrying on its own, so just note that
        // we're still trying rather than wrongly claiming permission was denied.
        if (err.code === err.PERMISSION_DENIED) {
          setPermissionDenied(true);
        } else {
          setLocationUnavailable(true);
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [id, order?.restaurantLocation]);

  const markers = useMemo<LiveMapMarker[]>(() => {
    const list: LiveMapMarker[] = [];
    if (order?.restaurantLocation) {
      list.push({
        lat: order.restaurantLocation.latitude,
        lng: order.restaurantLocation.longitude,
        label: "Restaurant",
        color: "#F97316",
      });
    }
    if (customerPos) {
      list.push({ lat: customerPos.lat, lng: customerPos.lng, label: "You", color: "#3B82F6" });
    }
    return list;
  }, [order?.restaurantLocation, customerPos]);

  return (
    <PageTransition>
      <div className="max-w-3xl">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground mb-4"
        >
          <ArrowLeft size={16} />
          Back
        </button>
        <h1 className="text-2xl font-bold mb-4" style={{ color: "#2B2118" }}>Track Order</h1>

        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center gap-1.5 bg-white border border-border rounded-full px-3 py-1.5 text-xs font-semibold shadow-sm">
            <Store size={12} style={{ color: "#F97316" }} /> Restaurant
          </div>
          {customerPos && (
            <div className="flex items-center gap-1.5 bg-white border border-border rounded-full px-3 py-1.5 text-xs font-semibold shadow-sm">
              <MapPin size={12} style={{ color: "#3B82F6" }} /> You
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-border p-4 mb-4">
          <div className="flex items-center gap-2">
            <Navigation size={18} style={{ color: "#FFB800" }} />
            <p className="font-bold text-[15px]" style={{ color: "#2B2118" }}>
              {permissionDenied
                ? "Enable location permission to see live distance."
                : distanceMeters == null
                  ? locationUnavailable
                    ? "Still trying to get a location fix… (this can take longer without GPS hardware)"
                    : "Finding your location…"
                  : distanceMeters >= 1000
                    ? `${(distanceMeters / 1000).toFixed(1)} km away`
                    : `${distanceMeters.toFixed(0)} m away`}
            </p>
          </div>
          {order && (
            <p className="text-xs mt-1" style={{ color: "#5B5147" }}>
              Order status: {order.status}
            </p>
          )}
        </div>

        <div className="relative h-[70vh] min-h-105 max-h-160 rounded-3xl overflow-hidden border border-border" style={{ backgroundColor: "#E7DCCB" }}>
          {markers.length > 0 ? (
            <LiveMap markers={markers} />
          ) : (
            <div className="h-full flex items-center justify-center">
              <div className="text-center">
                <MapPin size={48} className="mx-auto mb-2" style={{ color: "#9C6B00" }} />
                <p className="text-sm" style={{ color: "#5B5147" }}>Waiting for location data…</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
