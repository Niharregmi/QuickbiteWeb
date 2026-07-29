"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BookOpen, LayoutDashboard, Menu, X } from "lucide-react";
import { useAuth } from "@/lib/contexts/AuthContext";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const isLoginRoute = pathname === "/admin/login";
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (isLoginRoute || loading) return;
    if (!user || user.role !== "admin") {
      router.replace("/");
    }
  }, [isLoginRoute, loading, user, router]);

  if (isLoginRoute) {
    return <>{children}</>;
  }

  if (loading || !user || user.role !== "admin") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground text-sm">Checking access…</p>
      </div>
    );
  }

  const navLinks = (
    <>
      <Link
        href="/admin"
        onClick={() => setSidebarOpen(false)}
        className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-muted-foreground hover:bg-muted transition"
      >
        <LayoutDashboard size={16} />
        Overview
      </Link>
      <Link
        href="/admin/blogs"
        onClick={() => setSidebarOpen(false)}
        className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-muted-foreground hover:bg-muted transition"
      >
        <BookOpen size={16} />
        Blogs
      </Link>
      <Link
        href="/admin/users"
        onClick={() => setSidebarOpen(false)}
        className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-muted-foreground hover:bg-muted transition"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-users"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
        Users
      </Link>
    </>
  );

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              className="md:hidden p-2 -ml-2 rounded-lg text-muted-foreground hover:bg-muted transition"
              aria-label="Toggle navigation"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <Link href="/admin" className="text-xl font-bold tracking-tight text-foreground">
              Admin Panel
            </Link>
          </div>
          <button
            onClick={logout}
            className="text-sm text-muted-foreground hover:text-foreground transition"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-6 flex gap-6">
        {/* Sidebar - desktop */}
        <aside className="hidden md:block w-48 shrink-0">
          <nav className="space-y-1">{navLinks}</nav>
        </aside>

        {/* Sidebar - mobile off-canvas drawer */}
        {sidebarOpen && (
          <div className="md:hidden fixed inset-0 z-40 flex">
            <div
              className="absolute inset-0 bg-black/40"
              onClick={() => setSidebarOpen(false)}
            />
            <nav className="relative z-50 w-64 max-w-[80vw] h-full bg-card border-r border-border p-4 space-y-1 shadow-lg">
              {navLinks}
            </nav>
          </div>
        )}

        {/* Main content */}
        <main className="flex-1 bg-card rounded-2xl shadow-sm p-6 min-h-[60vh] min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
