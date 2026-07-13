"use client";

import { useAuth } from "@/lib/contexts/AuthContext";
import GlobalNav from "@/app/components/navigation/GlobalNav";
import { Logo } from "@/app/components/ui/logo";
import Link from "next/link";
import { LogOut } from "lucide-react";

export default function RestaurantLayout({ children }: { children: React.ReactNode }) {
  const { user, logout, loading } = useAuth();

  if (loading || !user || user.role !== "restaurant") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground text-sm">Checking access…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-white border-b">
        <div className="max-w-5xl mx-auto px-6 py-4 flex justify-between items-center">
          <Link href="/restaurant">
            <Logo size="sm" />
          </Link>
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium">{user.fullName}</span>
            <button
              onClick={logout}
              className="text-red-500 flex items-center gap-1 text-sm font-semibold"
            >
              <LogOut size={16} /> Logout
            </button>
          </div>
        </div>
      </header>

      <GlobalNav />

      <main className="max-w-5xl mx-auto px-6 py-6">{children}</main>
    </div>
  );
}
