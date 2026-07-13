"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/contexts/AuthContext";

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
  const { user } = useAuth();

  const links = user?.role === "restaurant" ? restaurantLinks : customerLinks;

  const item = (href: string, label: string) => (
    <Link
      key={href}
      href={href}
      className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
        path === href
          ? "bg-black text-white"
          : "text-gray-600 hover:bg-gray-100"
      }`}
    >
      {label}
    </Link>
  );

  return (
    <div className="flex gap-2 p-4 bg-white border-b">
      {links.map((l) => item(l.href, l.label))}
    </div>
  );
}
