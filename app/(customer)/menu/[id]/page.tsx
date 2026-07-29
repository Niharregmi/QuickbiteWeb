"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { getMenuItemById, type MenuItem } from "@/lib/api/menu";
import { useCart } from "@/lib/contexts/CartContext";
import PageTransition from "@/app/components/motion/PageTransition";
import ReviewSection from "@/app/components/ReviewSection";
import { ArrowLeft, ImageIcon, UtensilsCrossed, ShoppingCart, ShoppingBag } from "lucide-react";

export default function MenuItemDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { addItem, restaurantId, totalItems } = useCart();
  const [item, setItem] = useState<MenuItem | null>(null);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);

  useEffect(() => {
    getMenuItemById(id)
      .then((res) => setItem(res.data))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed to load menu item"));
  }, [id]);

  const handlePreOrder = () => {
    if (!item) return;
    if (restaurantId && restaurantId !== item.restaurant) {
      if (!confirm("Starting a new order will clear items from your other basket. Continue?")) return;
    }
    addItem(item.restaurant, item.restaurantName ?? "Restaurant", item);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <PageTransition>
      <div className="max-w-3xl">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground mb-6"
        >
          <ArrowLeft size={16} />
          Back
        </button>

        {error && (
          <div className="p-3 bg-destructive/10 border border-destructive/30 text-destructive rounded-xl text-sm">
            {error}
          </div>
        )}

        {!error && !item && (
          <div className="flex justify-center py-16">
            <div className="h-8 w-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: "#FFB800", borderTopColor: "transparent" }} />
          </div>
        )}

        {item && (
          <div className="bg-white rounded-3xl border border-border overflow-hidden">
            <div className="relative h-72" style={{ backgroundColor: "#F0EAE1" }}>
              {item.image ? (
                <Image src={item.image} alt={item.name} fill sizes="768px" className="object-cover" />
              ) : (
                <div className="h-full w-full flex items-center justify-center">
                  <ImageIcon size={48} style={{ color: "#9C6B00" }} />
                </div>
              )}
            </div>

            <div className="p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-bold" style={{ color: "#2B2118" }}>{item.name}</h1>
                  {item.restaurantName && (
                    <Link
                      href={`/restaurants/${item.restaurant}`}
                      className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold"
                      style={{ color: "#9B7300" }}
                    >
                      <UtensilsCrossed size={14} />
                      {item.restaurantName}
                    </Link>
                  )}
                </div>
                <div className="text-right shrink-0">
                  <p className="text-2xl font-bold" style={{ color: "#FFB800" }}>Rs. {item.price.toFixed(0)}</p>
                  <p className="text-xs text-muted-foreground">{item.tokenPrice.toFixed(0)} token to pre-order</p>
                </div>
              </div>

              {item.description && (
                <p className="mt-6 text-base leading-relaxed" style={{ color: "#5B5147" }}>
                  {item.description}
                </p>
              )}

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  onClick={handlePreOrder}
                  disabled={!item.isAvailable}
                  className="inline-flex items-center gap-2 h-12 px-6 rounded-xl font-semibold disabled:opacity-40"
                  style={{ backgroundColor: "#FFB800", color: "#000000" }}
                >
                  <ShoppingCart size={18} />
                  {item.isAvailable ? "Pre-Order" : "Sold Out"}
                </button>

                <Link
                  href="/checkout"
                  className="inline-flex items-center gap-2 h-12 px-6 rounded-xl font-semibold border"
                  style={{ borderColor: "#E7DCCB", color: "#3D3126" }}
                >
                  <ShoppingBag size={18} />
                  View Basket
                  {totalItems > 0 && (
                    <span
                      className="ml-1 h-5 min-w-5 px-1 rounded-full text-xs font-bold flex items-center justify-center"
                      style={{ backgroundColor: "#FFB800", color: "#000000" }}
                    >
                      {totalItems}
                    </span>
                  )}
                </Link>
              </div>
              {added && (
                <p className="mt-3 text-sm font-semibold" style={{ color: "#1E7A3D" }}>
                  Added to your basket!
                </p>
              )}
            </div>
          </div>
        )}

        {item && (
          <div className="mt-10">
            <ReviewSection targetType="menuItem" targetId={item.id} />
          </div>
        )}
      </div>
    </PageTransition>
  );
}
