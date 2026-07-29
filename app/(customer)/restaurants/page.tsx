"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { getRestaurants, type Restaurant } from "@/lib/api/restaurants";
import { Search, Store } from "lucide-react";

export default function RestaurantsPage() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [brokenImages, setBrokenImages] = useState<Set<string>>(new Set());

  useEffect(() => {
    const timeout = setTimeout(() => {
      setLoading(true);
      setError("");
      getRestaurants({ search })
        .then((res) => setRestaurants(res.data))
        .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed to load restaurants"))
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(timeout);
  }, [search]);

  return (
    <div className="p-6 space-y-4 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-foreground">Restaurants</h1>

        <div className="relative">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search restaurants..."
            className="w-full h-11 rounded-xl border border-input bg-card pl-10 pr-4 text-sm outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/40"
          />
        </div>

        {error && (
          <div className="p-3 bg-destructive/10 border border-destructive/30 text-destructive rounded-xl text-sm">
            {error}
          </div>
        )}

        {loading && <p className="text-muted-foreground text-sm">Loading restaurants...</p>}

        {!loading && !error && restaurants.length === 0 && (
          <p className="text-muted-foreground text-sm">No restaurants found.</p>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          {restaurants.map((r) => (
            <Link
              key={r.id}
              href={`/restaurants/${r.id}`}
              className="bg-card rounded-2xl shadow-[0_4px_16px_rgba(33,26,20,0.05)] overflow-hidden hover:shadow-md transition"
            >
              <div className="relative h-32 bg-muted flex items-center justify-center overflow-hidden">
                {r.coverImage && !brokenImages.has(r.id) ? (
                  <Image
                    src={r.coverImage}
                    alt={r.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                    onError={() => setBrokenImages((prev) => new Set(prev).add(r.id))}
                  />
                ) : (
                  <Store size={28} className="text-muted-foreground" />
                )}
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-foreground">{r.name}</h2>
                  {!r.isOpen && (
                    <span className="text-xs font-semibold text-destructive">Closed</span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  {r.cuisineType || "Various cuisine"}
                </p>
                {r.address && <p className="text-xs text-muted-foreground mt-1">{r.address}</p>}
              </div>
            </Link>
          ))}
        </div>
    </div>
  );
}
