"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { getMyRestaurant, type Restaurant } from "@/lib/api/restaurants";
import { getMyMenu, type MenuItem } from "@/lib/api/menu";
import PageTransition from "@/app/components/motion/PageTransition";
import { StaggerGrid, StaggerItem } from "@/app/components/motion/StaggerGrid";
import { UtensilsCrossed, CheckCircle2, Zap, ImageIcon } from "lucide-react";

export default function RestaurantOverviewPage() {
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [items, setItems] = useState<MenuItem[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getMyRestaurant(), getMyMenu()])
      .then(([r, m]) => {
        setRestaurant(r.data);
        setItems(m.data);
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed to load restaurant details"));
  }, []);

  if (error) {
    return (
      <div className="flex flex-col items-center py-16 text-center">
        <p style={{ color: "#B3261E" }}>Failed to load restaurant details</p>
      </div>
    );
  }

  if (!restaurant || items === null) {
    return (
      <div className="flex justify-center py-16">
        <div className="h-8 w-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: "#FFB800", borderTopColor: "transparent" }} />
      </div>
    );
  }

  const availableCount = items.filter((i) => i.isAvailable).length;

  return (
    <PageTransition>
      <div>
        <h1 className="text-[26px] font-bold" style={{ color: "#2B2118" }}>
          Welcome back, {restaurant.name}!
        </h1>
        <p className="mt-1.5 text-base" style={{ color: "#5B5147" }}>
          {restaurant.isOpen ? "Your restaurant is open for pre-orders." : "Your restaurant is currently marked closed."}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3.5 mt-6">
        <div className="bg-white rounded-2xl border p-4" style={{ borderColor: "#E7DCCB" }}>
          <UtensilsCrossed size={22} style={{ color: "#9C6B00" }} />
          <p className="mt-2.5 text-[22px] font-bold" style={{ color: "#2B2118" }}>{items.length}</p>
          <p className="text-[13px]" style={{ color: "#5B5147" }}>Menu Items</p>
        </div>
        <div className="bg-white rounded-2xl border p-4" style={{ borderColor: "#E7DCCB" }}>
          <CheckCircle2 size={22} style={{ color: "#9C6B00" }} />
          <p className="mt-2.5 text-[22px] font-bold" style={{ color: "#2B2118" }}>{availableCount}</p>
          <p className="text-[13px]" style={{ color: "#5B5147" }}>Available</p>
        </div>
      </div>

      <div
        className="rounded-2xl p-[18px] border flex items-start gap-4 mt-6"
        style={{ backgroundColor: "rgba(255,184,0,0.1)", borderColor: "rgba(255,184,0,0.5)" }}
      >
        <div className="h-11 w-11 shrink-0 rounded-full flex items-center justify-center p-2.5" style={{ backgroundColor: "#FFF6D6" }}>
          <Zap size={22} style={{ color: "#FFB800" }} />
        </div>
        <div>
          <p className="text-[17px] font-bold" style={{ color: "#3D3126" }}>Grow your pre-orders</p>
          <p className="mt-1 text-[13px] leading-snug" style={{ color: "rgba(91,81,71,0.85)" }}>
            Keep your menu up to date so travelers can order ahead and skip the wait when they
            arrive.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between mt-8">
        <h2 className="text-[22px] font-bold" style={{ color: "#2B2118" }}>Recent Menu Items</h2>
        <Link href="/restaurant/menu" className="text-sm font-bold" style={{ color: "#9B7300" }}>
          See All
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-2xl border p-5 text-center mt-4" style={{ borderColor: "#E7DCCB" }}>
          <UtensilsCrossed size={40} className="mx-auto" style={{ color: "#9C6B00" }} />
          <p className="mt-3" style={{ color: "#5B5147" }}>You haven&apos;t added any menu items yet.</p>
          <Link
            href="/restaurant/menu/new"
            className="inline-flex mt-3.5 h-11 items-center justify-center rounded-2xl px-5 text-sm font-bold"
            style={{ backgroundColor: "#FFB800", color: "#000000" }}
          >
            Add Menu Item
          </Link>
        </div>
      ) : (
        <StaggerGrid className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3 mt-4">
          {items.slice(0, 3).map((item) => (
            // Non-clickable, matching quickdine's exact "dead tap" -- to edit,
            // the owner must go via the Menu tab.
            <StaggerItem key={item.id}>
              <div className="h-full bg-white rounded-2xl border p-3.5 flex items-center gap-3.5" style={{ borderColor: "#E7DCCB" }}>
                <div className="h-14 w-14 shrink-0 rounded-2xl overflow-hidden relative flex items-center justify-center" style={{ backgroundColor: "#F0EAE1" }}>
                  {item.image ? (
                    <Image src={item.image} alt={item.name} fill sizes="56px" className="object-cover" />
                  ) : (
                    <ImageIcon size={22} style={{ color: "#9C6B00" }} />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-[15px] truncate" style={{ color: "#3D3126" }}>{item.name}</p>
                  <p className="text-[13px] font-bold mt-0.5" style={{ color: "#FFB800" }}>
                    Rs. {item.price.toFixed(0)} • {item.tokenPrice.toFixed(0)} tokens
                  </p>
                </div>
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>
      )}
    </PageTransition>
  );
}
