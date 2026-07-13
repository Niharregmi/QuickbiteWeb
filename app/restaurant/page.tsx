"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getMyRestaurant, updateMyRestaurant, type Restaurant } from "@/lib/api/restaurants";
import { Store, Menu as MenuIcon, ReceiptText } from "lucide-react";

export default function RestaurantOverviewPage() {
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toggling, setToggling] = useState(false);

  const load = () => {
    setLoading(true);
    getMyRestaurant()
      .then((res) => setRestaurant(res.data))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed to load restaurant"))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const toggleOpen = async () => {
    if (!restaurant) return;
    setToggling(true);
    try {
      const formData = new FormData();
      formData.append("isOpen", String(!restaurant.isOpen));
      const res = await updateMyRestaurant(formData);
      setRestaurant(res.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update status");
    } finally {
      setToggling(false);
    }
  };

  if (loading) return <p className="text-muted-foreground">Loading...</p>;

  if (error && !restaurant) {
    return (
      <div className="bg-card rounded-3xl shadow-[0_8px_30px_rgba(33,26,20,0.06)] p-8">
        <p className="text-destructive">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-card rounded-3xl shadow-[0_8px_30px_rgba(33,26,20,0.06)] p-8">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-2xl font-bold text-foreground">{restaurant?.name}</h1>
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
              restaurant?.isOpen ? "bg-primary/10 text-primary-dark" : "bg-destructive/10 text-destructive"
            }`}
          >
            {restaurant?.isOpen ? "Open" : "Closed"}
          </span>
        </div>
        <p className="text-muted-foreground mb-6">
          {restaurant?.address || "Add your address in Restaurant Profile"}
        </p>
        <button
          onClick={toggleOpen}
          disabled={toggling}
          className="inline-flex h-11 items-center justify-center rounded-2xl px-5 text-sm font-semibold bg-gradient-to-br from-primary to-primary-dark text-primary-foreground shadow-sm hover:brightness-105 disabled:opacity-50"
        >
          {toggling ? "Updating..." : restaurant?.isOpen ? "Close Restaurant" : "Open Restaurant"}
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/restaurant/profile"
          className="flex items-center gap-3 p-5 bg-card rounded-2xl shadow-[0_2px_8px_rgba(33,26,20,0.04)] hover:shadow-md transition"
        >
          <Store size={22} className="text-primary-dark" />
          <span className="font-semibold text-foreground">Profile</span>
        </Link>
        <Link
          href="/restaurant/menu"
          className="flex items-center gap-3 p-5 bg-card rounded-2xl shadow-[0_2px_8px_rgba(33,26,20,0.04)] hover:shadow-md transition"
        >
          <MenuIcon size={22} className="text-primary-dark" />
          <span className="font-semibold text-foreground">Menu</span>
        </Link>
        <Link
          href="/restaurant/orders"
          className="flex items-center gap-3 p-5 bg-card rounded-2xl shadow-[0_2px_8px_rgba(33,26,20,0.04)] hover:shadow-md transition"
        >
          <ReceiptText size={22} className="text-primary-dark" />
          <span className="font-semibold text-foreground">Orders</span>
        </Link>
      </div>
    </div>
  );
}
