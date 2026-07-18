"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/contexts/AuthContext";
import { Menu as MenuIcon, X } from "lucide-react";

const customerLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/restaurants", label: "Restaurants" },
  { href: "/my-orders", label: "My Orders" },
  { href: "/settings", label: "Settings" },
];

const restaurantLinks = [
  { href: "/restaurant", label: "Dashboard" },
  { href: "/restaurant/menu", label: "Menu" },
  { href: "/restaurant/orders", label: "Orders" },
  { href: "/settings", label: "Settings" },
];

export default function GlobalNav() {
  const path = usePathname();
  const { user, loading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = user?.role === "restaurant" ? restaurantLinks : customerLinks;

  const item = (href: string, label: string, onClick?: () => void) => (
    <Link
      key={href}
      href={href}
      onClick={onClick}
      className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
        path === href
          ? "bg-black text-white"
          : "text-gray-600 hover:bg-gray-100"
      }`}
    >
      {label}
    </Link>
  );

  // While the initial auth check is still in flight, `user` is null
  // regardless of the eventual role, so rendering `customerLinks` here would
  // flash the wrong link set for restaurant users before flipping to
  // `restaurantLinks`. Render a fixed-height placeholder instead so there's
  // no layout shift once the real links appear.
  if (loading) {
    return <div className="h-[60px] bg-white border-b" aria-hidden="true" />;
  }

  return (
    <div className="bg-white border-b">
      <div className="flex items-center justify-between p-4 md:justify-start md:gap-2">
        <div className="hidden md:flex md:gap-2">
          {links.map((l) => item(l.href, l.label))}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl text-gray-600 hover:bg-gray-100 transition"
        >
          {mobileOpen ? <X size={20} /> : <MenuIcon size={20} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="flex flex-col gap-1 px-4 pb-4 md:hidden">
          {links.map((l) => item(l.href, l.label, () => setMobileOpen(false)))}
        </div>
      )}
    </div>
  );
}
