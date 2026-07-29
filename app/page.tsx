"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { UtensilsCrossed } from "lucide-react";
import { useAuth } from "@/lib/contexts/AuthContext";

const SPLASH_DURATION_MS = 3000;
const SEEN_LOCATION_INTRO_KEY = "hasSeenLocationPermissionIntro";

// Web port of quickdine's SplashPage: fixed 3s splash, then routes based on
// auth state/role, gated by the location-permission intro screen if it
// hasn't been seen yet. The swipeable onboarding carousel is a mobile-only
// concept (quickdine's first-run app tutorial) and is intentionally skipped
// on the web -- signed-out visitors go straight to role selection instead.
export default function SplashPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;

    const timer = setTimeout(() => {
      const destination = !user
        ? "/signup"
        : user.role === "restaurant"
          ? "/restaurant"
          : "/dashboard";

      const seenIntro =
        typeof window !== "undefined" && window.localStorage.getItem(SEEN_LOCATION_INTRO_KEY) === "true";

      if (!seenIntro) {
        router.replace(`/location-permission?next=${encodeURIComponent(destination)}`);
      } else {
        router.replace(destination);
      }
    }, SPLASH_DURATION_MS);

    return () => clearTimeout(timer);
  }, [loading, user, router]);

  return (
    <main
      className="flex flex-1 flex-col items-center justify-center px-6"
      style={{ background: "linear-gradient(to bottom, #FFF9E6, #FFFFFF)" }}
    >
      <div className="flex flex-col items-center animate-[fadeIn_0.8s_ease-out]">
        <div
          className="h-[120px] w-[120px] rounded-[28px] flex items-center justify-center shadow-lg animate-[scaleIn_1.2s_ease-out]"
          style={{
            background: "linear-gradient(135deg, #FFB800, #FFD54F)",
            boxShadow: "0 16px 40px rgba(255, 184, 0, 0.25)",
          }}
        >
          <UtensilsCrossed size={56} className="text-white" />
        </div>

        <div className="mt-10 text-center">
          <h1 className="text-[34px] font-extrabold tracking-tight" style={{ color: "#2B2118" }}>
            QuickDine
          </h1>
          <p className="mt-3 text-base" style={{ color: "rgba(91, 81, 71, 0.8)" }}>
            Smart dining and queue-free pre-ordering
          </p>
        </div>

        <div
          className="mt-16 h-6 w-6 rounded-full border-2 border-t-transparent animate-spin"
          style={{ borderColor: "rgba(255, 184, 0, 0.8)", borderTopColor: "transparent" }}
        />
      </div>
    </main>
  );
}
