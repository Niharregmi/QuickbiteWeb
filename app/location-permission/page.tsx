"use client";

import { Suspense, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MapPin } from "lucide-react";

const SEEN_LOCATION_INTRO_KEY = "hasSeenLocationPermissionIntro";

function LocationPermissionContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/dashboard";
  const [requesting, setRequesting] = useState(false);
  const proceeded = useRef(false);

  const proceed = () => {
    if (proceeded.current) return;
    proceeded.current = true;
    window.localStorage.setItem(SEEN_LOCATION_INTRO_KEY, "true");
    router.replace(next);
  };

  // Regardless of the browser's grant/deny outcome, we continue -- matches
  // quickdine's behavior of not branching on the permission result. A
  // getCurrentPosition call has no default timeout, so a slow/stuck location
  // fix could otherwise leave the user stranded on this screen forever --
  // both the explicit `timeout` option and this fallback timer guarantee we
  // always move on.
  const enableLocation = () => {
    setRequesting(true);
    const fallback = setTimeout(proceed, 6000);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        () => {
          clearTimeout(fallback);
          proceed();
        },
        () => {
          clearTimeout(fallback);
          proceed();
        },
        { timeout: 5000 }
      );
    } else {
      clearTimeout(fallback);
      proceed();
    }
  };

  return (
    <main className="min-h-screen flex flex-col px-6" style={{ background: "#F7F1E8" }}>
      <div className="flex-[2]" />

      <div className="flex flex-col items-center text-center max-w-md mx-auto">
        <div
          className="h-[140px] w-[140px] rounded-full flex items-center justify-center shadow-lg"
          style={{
            background: "linear-gradient(135deg, #FFB800, #FFD54F)",
            boxShadow: "0 10px 30px rgba(255, 184, 0, 0.25)",
          }}
        >
          <MapPin size={70} className="text-white" />
        </div>

        <h1 className="mt-10 text-[28px] font-extrabold" style={{ color: "#2B2118" }}>
          Enable Location
        </h1>
        <p className="mt-4 text-base leading-relaxed" style={{ color: "#5B5147" }}>
          We use your location to time your order with your journey, so it&apos;s ready the
          moment you arrive — cutting your wait by up to 90%.
        </p>
      </div>

      <div className="flex-[3]" />

      <div className="pb-2 space-y-3 max-w-md w-full mx-auto">
        <button
          onClick={enableLocation}
          disabled={requesting}
          className="w-full h-14 rounded-2xl text-lg font-bold text-black disabled:opacity-60"
          style={{ backgroundColor: "#FFB800" }}
        >
          {requesting ? "Getting your location…" : "Enable Location"}
        </button>
        <button onClick={proceed} className="w-full text-center text-sm font-medium py-2" style={{ color: "#9B7300" }}>
          Not Now
        </button>
      </div>
    </main>
  );
}

export default function LocationPermissionPage() {
  return (
    <Suspense fallback={null}>
      <LocationPermissionContent />
    </Suspense>
  );
}
