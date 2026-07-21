"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { getMyMenu, type MenuItem } from "@/lib/api/menu";
import PageTransition from "@/app/components/motion/PageTransition";
import { StaggerGrid, StaggerItem } from "@/app/components/motion/StaggerGrid";
import { Plus, UtensilsCrossed, ImageIcon } from "lucide-react";

export default function RestaurantMenuPage() {
  const [items, setItems] = useState<MenuItem[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getMyMenu()
      .then((res) => setItems(res.data))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed to load menu items"));
  }, []);

  return (
    <PageTransition>
    <div className="pb-24">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold" style={{ color: "#2B2118" }}>Your Menu</h1>
      </div>

      {error && (
        <div className="p-3 bg-destructive/10 border border-destructive/30 text-destructive rounded-xl text-sm mb-4">
          {error}
        </div>
      )}

      {!error && items === null && (
        <div className="flex justify-center py-16">
          <div className="h-8 w-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: "#FFB800", borderTopColor: "transparent" }} />
        </div>
      )}

      {items?.length === 0 && (
        <div className="text-center pt-24">
          <UtensilsCrossed size={56} className="mx-auto" style={{ color: "#9C6B00" }} />
          <p className="mt-4 text-lg font-bold" style={{ color: "#2B2118" }}>No menu items yet</p>
          <p className="mt-2 px-10" style={{ color: "#5B5147" }}>
            Tap &quot;Add Item&quot; to start building your menu so travelers can pre-order.
          </p>
        </div>
      )}

      <StaggerGrid className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
        {items?.map((item) => (
          // Entire card is one tap target -> dedicated edit page. Availability
          // is a read-only status badge here; toggling it happens on the edit
          // page, matching quickdine exactly (no inline actions on this list).
          <StaggerItem key={item.id}>
            <Link
              href={`/restaurant/menu/${item.id}/edit`}
              className="h-full flex items-center gap-3.5 bg-white rounded-2xl border p-3.5 hover:shadow-md transition-shadow"
              style={{ borderColor: "#E7DCCB" }}
            >
              <div className="h-16 w-16 shrink-0 rounded-2xl overflow-hidden relative flex items-center justify-center" style={{ backgroundColor: "#F0EAE1" }}>
                {item.image ? (
                  <Image src={item.image} alt={item.name} fill sizes="64px" className="object-cover" />
                ) : (
                  <ImageIcon size={24} style={{ color: "#9C6B00" }} />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-[16px] truncate" style={{ color: "#3D3126" }}>{item.name}</p>
                <p className="text-[13px] font-bold mt-1" style={{ color: "#FFB800" }}>
                  Rs. {item.price.toFixed(0)} • {item.tokenPrice.toFixed(0)} tokens • {item.category}
                </p>
              </div>
              <span
                className="shrink-0 text-[11px] font-bold px-2.5 py-1.5 rounded-full"
                style={
                  item.isAvailable
                    ? { backgroundColor: "#E6F4EA", color: "#1E7A3D" }
                    : { backgroundColor: "#FBE7E7", color: "#B3261E" }
                }
              >
                {item.isAvailable ? "Available" : "Unavailable"}
              </span>
            </Link>
          </StaggerItem>
        ))}
      </StaggerGrid>

      <Link
        href="/restaurant/menu/new"
        className="fixed bottom-6 right-6 flex items-center gap-2 h-14 px-6 rounded-2xl font-bold shadow-lg"
        style={{ backgroundColor: "#FFB800", color: "#000000" }}
      >
        <Plus size={20} />
        Add Item
      </Link>
    </div>
    </PageTransition>
  );
}
