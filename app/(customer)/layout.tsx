"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/lib/contexts/AuthContext";
import { Logo } from "@/app/components/ui/logo";
import PageTransition from "@/app/components/motion/PageTransition";
import {
  Menu as MenuIcon,
  X,
  Home,
  Store,
  ReceiptText,
  Settings as SettingsIcon,
  CreditCard,
  HelpCircle,
  LogOut,
  User,
  LogIn,
} from "lucide-react";

const topNavLinks = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/restaurants", label: "Restaurants", icon: Store },
  { href: "/my-orders", label: "Orders", icon: ReceiptText },
];

// Matches quickdine: guests may freely browse Home/Restaurants (no account
// needed), but Orders/Checkout/Settings require a real, logged-in customer.
const GUEST_ALLOWED_PREFIXES = ["/dashboard", "/restaurants"];

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isGuestAllowedRoute = GUEST_ALLOWED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );

  useEffect(() => {
    if (loading) return;
    if (!user && !isGuestAllowedRoute) {
      router.replace("/login");
    } else if (user?.role === "restaurant") {
      router.replace("/restaurant");
    }
  }, [loading, user, isGuestAllowedRoute, router]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  if (loading || user?.role === "restaurant" || (!user && !isGuestAllowedRoute)) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground text-sm">Checking access…</p>
      </div>
    );
  }

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  const sidebarLinks = [
    { href: "/settings/payment-methods", label: "Payment Methods", icon: CreditCard },
    { href: "/settings", label: "Settings", icon: SettingsIcon },
    { href: "/help", label: "Help Center", icon: HelpCircle, stub: true },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card/90 backdrop-blur-sm border-b border-border sticky top-0 z-20">
        <div className="web-container px-6 lg:px-10 py-4 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted/60"
            >
              {mobileOpen ? <X size={18} /> : <MenuIcon size={18} />}
            </button>
            <Link href="/dashboard">
              <Logo size="sm" />
            </Link>
          </div>

          <nav className="hidden md:flex items-center gap-1">
            {topNavLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`relative px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                  isActive(l.href) ? "text-foreground font-semibold" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {l.label}
                {isActive(l.href) && (
                  <span className="absolute left-4 right-4 -bottom-[15px] h-[2px] bg-primary rounded-full" />
                )}
              </Link>
            ))}
          </nav>

          {user ? (
            <Link
              href="/settings"
              className="h-9 w-9 rounded-full bg-muted overflow-hidden flex items-center justify-center shrink-0 ring-1 ring-border hover:ring-primary transition"
              aria-label="Profile"
            >
              {user.profilePicture ? (
                // eslint-disable-next-line @next/next/no-img-element -- small avatar, next/image not worth the config for this
                <img src={user.profilePicture} alt={user.fullName} className="h-full w-full object-cover" />
              ) : (
                <User size={16} className="text-muted-foreground" />
              )}
            </Link>
          ) : (
            <Link
              href="/login"
              className="shrink-0 inline-flex h-9 items-center gap-1.5 px-4 rounded-xl text-sm font-semibold bg-primary text-primary-foreground hover:brightness-105 transition"
            >
              <LogIn size={14} />
              Log In
            </Link>
          )}
        </div>

        {mobileOpen && (
          <nav className="md:hidden flex flex-col gap-1 px-6 pb-4">
            {topNavLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`px-3.5 py-2 rounded-xl text-sm font-medium ${
                  isActive(l.href) ? "bg-primary/10 text-primary-dark" : "text-muted-foreground hover:bg-muted/60"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>
        )}
      </header>

      <div className="web-container px-6 lg:px-10 py-10 grid gap-8 md:grid-cols-[260px_1fr] items-start">
        <aside className="hidden md:flex flex-col gap-4 sticky top-24">
          {user ? (
            <>
              <div className="bg-card rounded-2xl border border-border p-5 flex flex-col items-center text-center">
                <div className="h-16 w-16 rounded-full bg-muted overflow-hidden flex items-center justify-center mb-3">
                  {user.profilePicture ? (
                    // eslint-disable-next-line @next/next/no-img-element -- small avatar, next/image not worth the config for this
                    <img src={user.profilePicture} alt={user.fullName} className="h-full w-full object-cover" />
                  ) : (
                    <User size={24} className="text-muted-foreground" />
                  )}
                </div>
                <p className="font-semibold text-foreground text-sm">{user.fullName}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{user.email}</p>
              </div>

              <nav className="bg-card rounded-2xl border border-border p-1.5">
                {sidebarLinks.map((l) => {
                  const Icon = l.icon;
                  return (
                    <Link
                      key={l.href}
                      href={l.stub ? "#" : l.href}
                      onClick={l.stub ? (e) => e.preventDefault() : undefined}
                      title={l.stub ? "Coming soon" : undefined}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        isActive(l.href)
                          ? "bg-primary/10 text-foreground font-semibold"
                          : l.stub
                            ? "text-muted-foreground/50 cursor-default"
                            : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                      }`}
                    >
                      <Icon size={16} />
                      {l.label}
                    </Link>
                  );
                })}
              </nav>

              <button
                onClick={logout}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-destructive hover:bg-destructive/5 transition-colors"
              >
                <LogOut size={16} />
                Logout
              </button>
            </>
          ) : (
            <div className="bg-card rounded-2xl border border-border p-5 text-center space-y-3">
              <p className="text-sm font-semibold text-foreground">You&apos;re browsing as a guest</p>
              <p className="text-xs text-muted-foreground">
                Log in to place orders, track deliveries, and save your preferences.
              </p>
              <Link
                href="/login"
                className="inline-flex w-full h-10 items-center justify-center rounded-xl text-sm font-semibold bg-primary text-primary-foreground hover:brightness-105 transition"
              >
                Log In / Register
              </Link>
            </div>
          )}
        </aside>

        <main className="min-w-0">
          <PageTransition key={pathname}>{children}</PageTransition>
        </main>
      </div>
    </div>
  );
}
