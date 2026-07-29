"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { getRestaurantById, type Restaurant } from "@/lib/api/restaurants";
import { getMenuByRestaurant, type MenuItem } from "@/lib/api/menu";
import { useCart } from "@/lib/contexts/CartContext";
import ReviewSection from "@/app/components/ReviewSection";
import type { LiveMapMarker } from "@/app/components/LiveMap";
import { Store, Heart, Share2, Navigation } from "lucide-react";

// Leaflet touches `window`/`document` at import time, so it can only ever run
// client-side -- ssr: false keeps it out of the server render entirely.
const LiveMap = dynamic(() => import("@/app/components/LiveMap"), { ssr: false });

// Mirrors quickdine's adaptive-precision GPS bands. Browsers have no tunable
// distanceFilter/accuracy-band API the way Geolocator does, so we compute the
// band client-side purely for the display label -- the actual watchPosition
// stream always runs at high accuracy, we just don't throttle it further.
const BANDS = [
  { min: 10000, label: "Far away — updating every ~500m moved" },
  { min: 2000, label: "Getting closer — updating every ~150m moved" },
  { min: 500, label: "Nearby — updating every ~40m moved" },
  { min: 0, label: "Almost there — updating every ~10m moved" },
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

export default function RestaurantDetails() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { totalItems } = useCart();
  const [favoriteMessage, setFavoriteMessage] = useState("");
  const [coverImageBroken, setCoverImageBroken] = useState(false);

  const [result, setResult] = useState<{
    id: string;
    restaurant: Restaurant | null;
    menu: MenuItem[];
    error: string;
  } | null>(null);

  useEffect(() => {
    Promise.all([getRestaurantById(id), getMenuByRestaurant(id)])
      .then(([r, m]) => {
        setResult({ id, restaurant: r.data, menu: m.data, error: "" });
      })
      .catch((err: unknown) => {
        setResult({
          id,
          restaurant: null,
          menu: [],
          error: err instanceof Error ? err.message : "Failed to load restaurant",
        });
      });
  }, [id]);

  const loading = result?.id !== id;
  const restaurant = loading ? null : result?.restaurant ?? null;
  const menu = loading ? [] : result?.menu ?? [];
  const error = loading ? "" : result?.error ?? "";

  // Live GPS distance card + map
  const [distanceState, setDistanceState] = useState<"denied" | "finding" | "known">("finding");
  const [distanceMeters, setDistanceMeters] = useState<number | null>(null);
  const [customerPos, setCustomerPos] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    if (!restaurant?.location) return;
    if (!navigator.geolocation) {
      setDistanceState("denied");
      return;
    }
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setDistanceState("known");
        setCustomerPos({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setDistanceMeters(
          haversineMeters(
            pos.coords.latitude,
            pos.coords.longitude,
            restaurant.location.latitude,
            restaurant.location.longitude
          )
        );
      },
      (err) => {
        // Only a real PERMISSION_DENIED is a dead end; POSITION_UNAVAILABLE/
        // TIMEOUT (common on desktops without GPS hardware) just means
        // watchPosition is still retrying in the background, so keep
        // showing "finding" rather than wrongly claiming denial.
        if (err.code === err.PERMISSION_DENIED) setDistanceState("denied");
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, [restaurant?.location]);

  const band = distanceMeters != null ? BANDS.find((b) => distanceMeters >= b.min) : null;

  const mapMarkers = useMemo<LiveMapMarker[]>(() => {
    const list: LiveMapMarker[] = [];
    if (restaurant?.location) {
      list.push({
        lat: restaurant.location.latitude,
        lng: restaurant.location.longitude,
        label: restaurant.name,
        color: "#F97316",
      });
    }
    if (customerPos) {
      list.push({ lat: customerPos.lat, lng: customerPos.lng, label: "You", color: "#3B82F6" });
    }
    return list;
  }, [restaurant?.location, restaurant?.name, customerPos]);

  const grouped = menu.reduce<Record<string, MenuItem[]>>((acc, item) => {
    const key = item.category || "General";
    acc[key] = acc[key] || [];
    acc[key].push(item);
    return acc;
  }, {});

  return (
    <>
      <div className="p-6 space-y-4 max-w-3xl mx-auto pb-24">
        {loading && <p className="text-muted-foreground text-sm">Loading...</p>}
        {error && (
          <div className="p-3 bg-destructive/10 border border-destructive/30 text-destructive rounded-xl text-sm">
            {error}
          </div>
        )}

        {restaurant && (
          <>
            <div className="bg-card rounded-3xl shadow-[0_4px_16px_rgba(33,26,20,0.05)] overflow-hidden">
              <div className="relative h-40 bg-muted flex items-center justify-center overflow-hidden">
                {restaurant.coverImage && !coverImageBroken ? (
                  <Image
                    src={restaurant.coverImage}
                    alt={restaurant.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 768px"
                    className="object-cover"
                    onError={() => setCoverImageBroken(true)}
                  />
                ) : (
                  <Store size={32} className="text-muted-foreground" />
                )}
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <h1 className="text-xl font-bold text-foreground">{restaurant.name}</h1>
                  <div className="flex items-center gap-1 shrink-0">
                    {/* Both are decorative -- favorite is toast-only, share is fully inert, matching quickdine. */}
                    <button
                      onClick={() => setFavoriteMessage("Added to favorites!")}
                      aria-label="Favorite"
                      className="h-8 w-8 rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted/60"
                    >
                      <Heart size={16} />
                    </button>
                    <button aria-label="Share" className="h-8 w-8 rounded-full flex items-center justify-center text-muted-foreground">
                      <Share2 size={16} />
                    </button>
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                        restaurant.isOpen
                          ? "bg-primary/10 text-primary-dark"
                          : "bg-destructive/10 text-destructive"
                      }`}
                    >
                      {restaurant.isOpen ? "Open" : "Closed"}
                    </span>
                  </div>
                </div>
                {favoriteMessage && <p className="text-xs text-primary-dark mt-1">{favoriteMessage}</p>}
                {restaurant.description && (
                  <p className="text-sm text-muted-foreground mt-1">{restaurant.description}</p>
                )}
                {restaurant.address && (
                  <p className="text-xs text-muted-foreground mt-1">{restaurant.address}</p>
                )}

                {restaurant.location && (
                  <div
                    className="mt-4 rounded-xl p-3.5 flex items-start gap-2.5"
                    style={{ backgroundColor: "rgba(255,184,0,0.08)", border: "1px solid rgba(255,184,0,0.4)" }}
                  >
                    <Navigation size={18} className="text-primary-dark shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-sm text-foreground">
                        {distanceState === "denied"
                          ? "Live distance unavailable"
                          : distanceState === "finding"
                            ? "Finding your location…"
                            : distanceMeters! >= 1000
                              ? `${(distanceMeters! / 1000).toFixed(1)} km away`
                              : `${distanceMeters!.toFixed(0)} m away`}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {distanceState === "denied"
                          ? "Enable location permission to see how far you are and time your pre-order."
                          : distanceState === "finding"
                            ? "We'll show your live distance once GPS locks on."
                            : band?.label}
                      </p>
                    </div>
                  </div>
                )}

                {restaurant.location && (
                  <div
                    className="relative h-48 mt-4 rounded-xl overflow-hidden border border-border"
                    style={{ backgroundColor: "#E7DCCB" }}
                  >
                    <LiveMap markers={mapMarkers} />
                  </div>
                )}
              </div>
            </div>

            {Object.entries(grouped).map(([category, items]) => (
              <div key={category} className="space-y-2">
                <h2 className="font-semibold text-foreground">{category}</h2>
                <div className="space-y-2">
                  {items.map((item) => (
                    <Link
                      key={item.id}
                      href={`/menu/${item.id}`}
                      className="flex items-center justify-between gap-4 bg-card rounded-2xl p-4 shadow-[0_2px_8px_rgba(33,26,20,0.04)] hover:shadow-md transition-shadow"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-foreground truncate">{item.name}</p>
                        {item.description && (
                          <p className="text-xs text-muted-foreground truncate">{item.description}</p>
                        )}
                        <p className="text-sm font-semibold text-primary-dark mt-1">
                          Rs. {item.price.toFixed(0)} • {item.tokenPrice.toFixed(0)} tokens
                        </p>
                      </div>
                      <span
                        className="shrink-0 h-9 px-4 rounded-xl text-xs font-bold flex items-center justify-center"
                        style={
                          restaurant.isOpen && item.isAvailable
                            ? { backgroundColor: "#FFF6D6", color: "#9C6B00", border: "1px solid #FFB800" }
                            : { backgroundColor: "#F0EAE1", color: "#9C9184", border: "1px solid #E7DCCB" }
                        }
                      >
                        {!restaurant.isOpen ? "Closed" : item.isAvailable ? "Pre-Order" : "Sold Out"}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}

            {menu.length === 0 && !loading && (
              <p className="text-muted-foreground text-sm">This restaurant hasn&apos;t added any menu items yet.</p>
            )}

            <div className="pt-4">
              <ReviewSection targetType="restaurant" targetId={restaurant.id} />
            </div>
          </>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-border p-4 flex items-center justify-between shadow-[0_-4px_12px_rgba(0,0,0,0.06)]">
        <span className="font-bold text-foreground">Basket: {totalItems} items</span>
        <button
          onClick={() => router.push("/checkout")}
          className="h-11 px-6 rounded-xl text-sm font-bold text-white"
          style={{ backgroundColor: "#FFB800" }}
        >
          Pre-Order Now
        </button>
      </div>
    </>
  );
}
