"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/lib/contexts/AuthContext";
import { getAllMenuItems, type MenuItem } from "@/lib/api/menu";
import { getRestaurants, type Restaurant } from "@/lib/api/restaurants";
import ThemeModeSwitch from "@/app/components/ThemeModeSwitch";
import { StaggerGrid, StaggerItem } from "@/app/components/motion/StaggerGrid";
import HoverCard from "@/app/components/motion/HoverCard";
import { Bell, Search, Zap, Wallet, UtensilsCrossed, ImageIcon, Store } from "lucide-react";

type ViewMode = "food" | "restaurants";

export default function HomeScreen() {
  const { user } = useAuth();
  const [viewMode, setViewMode] = useState<ViewMode>("food");
  const [items, setItems] = useState<MenuItem[] | null>(null);
  const [restaurants, setRestaurants] = useState<Restaurant[] | null>(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [bellMessage, setBellMessage] = useState("");

  useEffect(() => {
    const timeout = setTimeout(() => {
      setError("");
      if (viewMode === "food") {
        getAllMenuItems({ search, limit: 24 })
          .then((res) => setItems(res.data))
          .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed to load menu items"));
      } else {
        getRestaurants({ search, limit: 24 })
          .then((res) => setRestaurants(res.data))
          .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed to load restaurants"));
      }
    }, 250);
    return () => clearTimeout(timeout);
  }, [search, viewMode]);

  const firstName = user?.fullName ? user.fullName.split(" ")[0] : "Guest";
  const loading = viewMode === "food" ? items === null : restaurants === null;
  const isEmpty = viewMode === "food" ? items?.length === 0 : restaurants?.length === 0;

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-extrabold" style={{ color: "#2B2118" }}>
          QuickDine
        </h1>
        <div className="flex items-center gap-1">
          <ThemeModeSwitch />
          <button
            onClick={() => setBellMessage("No new notifications")}
            className="h-9 w-9 rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted/60"
            aria-label="Notifications"
          >
            <Bell size={20} />
          </button>
        </div>
      </div>
      {bellMessage && <p className="text-xs text-muted-foreground -mt-8">{bellMessage}</p>}

      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
        <div>
          <h2 className="text-4xl font-bold tracking-tight" style={{ color: "#2B2118" }}>
            Welcome back, {firstName}!
          </h2>
          <p className="mt-2 text-lg" style={{ color: "#5B5147" }}>
            What are you craving today?
          </p>
        </div>

        <div className="relative w-full lg:w-96">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: "#5B5147" }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search for food, cafes, or dishes..."
            className="w-full h-12 rounded-xl pl-11 pr-4 text-sm bg-white border border-border outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/40"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div
          className="rounded-2xl p-6 border flex items-start gap-4"
          style={{ backgroundColor: "rgba(255,184,0,0.08)", borderColor: "rgba(255,184,0,0.4)" }}
        >
          <div className="h-11 w-11 shrink-0 rounded-full flex items-center justify-center" style={{ backgroundColor: "#FFF6D6" }}>
            <Zap size={20} style={{ color: "#FFB800" }} />
          </div>
          <div>
            <p className="font-bold" style={{ color: "#3D3126" }}>DriveThru AI Recommendation</p>
            <p className="mt-1 text-sm leading-snug" style={{ color: "rgba(91,81,71,0.85)" }}>
              Skip the lunch rush: order now for pick-up at 12:45 PM right after your lecture.
            </p>
          </div>
        </div>

        <div
          className="rounded-2xl p-6 border flex items-start gap-4"
          style={{ backgroundColor: "rgba(43,33,24,0.04)", borderColor: "#E7DCCB" }}
        >
          <div className="h-11 w-11 shrink-0 rounded-full flex items-center justify-center" style={{ backgroundColor: "#F0EAE1" }}>
            <Wallet size={20} style={{ color: "#9C6B00" }} />
          </div>
          <div>
            <p className="font-bold" style={{ color: "#3D3126" }}>Pay a Small Token Now</p>
            <p className="mt-1 text-sm leading-snug" style={{ color: "rgba(91,81,71,0.85)" }}>
              Reserve your order with a small token payment and settle the rest in person.
            </p>
          </div>
        </div>
      </div>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h2 className="text-2xl font-bold" style={{ color: "#2B2118" }}>Featured Cafeterias</h2>

          <div className="flex gap-1 bg-muted rounded-2xl p-1 w-fit">
            {(["food", "restaurants"] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-4 py-1.5 rounded-xl text-sm font-semibold transition ${
                  viewMode === mode ? "bg-white text-foreground shadow-sm" : "text-muted-foreground"
                }`}
              >
                {mode === "food" ? "Food" : "Restaurants"}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="text-sm" style={{ color: "#5B5147" }}>{error}</p>}

        {!error && loading && (
          <div className="flex justify-center py-16">
            <div className="h-8 w-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: "#FFB800", borderTopColor: "transparent" }} />
          </div>
        )}

        {!error && !loading && isEmpty && (
          <div className="rounded-2xl border p-10 text-center" style={{ borderColor: "#E7DCCB" }}>
            <p style={{ color: "#5B5147" }}>
              {viewMode === "food" ? "No menu items available yet. Check back soon!" : "No restaurants available yet. Check back soon!"}
            </p>
          </div>
        )}

        {!error && !loading && viewMode === "food" && items && items.length > 0 && (
          <StaggerGrid className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((item) => (
              <StaggerItem key={item.id}>
                <Link href={`/menu/${item.id}`} className="block h-full">
                  <HoverCard className="h-full bg-white rounded-2xl border border-border overflow-hidden">
                    <div className="relative h-40" style={{ backgroundColor: "#F0EAE1" }}>
                      {item.image ? (
                        <Image src={item.image} alt={item.name} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover" />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center">
                          <ImageIcon size={32} style={{ color: "#9C6B00" }} />
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <p className="font-semibold truncate" style={{ color: "#2B2118" }}>{item.name}</p>
                      {item.description && (
                        <p className="text-xs mt-1 line-clamp-2" style={{ color: "#5B5147" }}>{item.description}</p>
                      )}
                      <div className="flex items-center justify-between mt-3">
                        <span className="text-sm font-bold" style={{ color: "#FFB800" }}>Rs. {item.price.toFixed(0)}</span>
                        {item.restaurantName && (
                          <span
                            className="text-[11px] font-semibold px-2 py-1 rounded-full flex items-center gap-1"
                            style={{ backgroundColor: "#F0EAE1", color: "#9C6B00" }}
                          >
                            <UtensilsCrossed size={10} />
                            {item.restaurantName}
                          </span>
                        )}
                      </div>
                    </div>
                  </HoverCard>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}

        {!error && !loading && viewMode === "restaurants" && restaurants && restaurants.length > 0 && (
          <StaggerGrid className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {restaurants.map((r) => (
              <StaggerItem key={r.id}>
                <Link href={`/restaurants/${r.id}`} className="block h-full">
                  <HoverCard className="h-full bg-white rounded-2xl border border-border overflow-hidden">
                    <div className="relative h-40" style={{ backgroundColor: "#F0EAE1" }}>
                      {r.coverImage ? (
                        <Image src={r.coverImage} alt={r.name} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover" />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center">
                          <Store size={32} style={{ color: "#9C6B00" }} />
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold truncate" style={{ color: "#2B2118" }}>{r.name}</p>
                        <span
                          className="shrink-0 text-[11px] font-semibold px-2 py-1 rounded-full"
                          style={
                            r.isOpen
                              ? { backgroundColor: "#E6F4EA", color: "#1E7A3D" }
                              : { backgroundColor: "#FBE7E7", color: "#B3261E" }
                          }
                        >
                          {r.isOpen ? "Open" : "Closed"}
                        </span>
                      </div>
                      <p className="text-xs mt-1 truncate" style={{ color: "#5B5147" }}>
                        {r.cuisineType || "Various cuisine"}
                      </p>
                      {r.address && (
                        <p className="text-xs mt-0.5 truncate" style={{ color: "#9C9184" }}>{r.address}</p>
                      )}
                    </div>
                  </HoverCard>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}
      </div>
    </div>
  );
}
