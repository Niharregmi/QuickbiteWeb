"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { completeGoogleRestaurantProfile } from "@/lib/api/restaurants";
import { useAuth } from "@/lib/contexts/AuthContext";
import { UtensilsCrossed, Loader2, LocateFixed } from "lucide-react";

export default function CompleteRestaurantProfileForm() {
  const router = useRouter();
  const { checkAuth } = useAuth();
  const [phoneNumber, setPhoneNumber] = useState("");
  const [restaurantName, setRestaurantName] = useState("");
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [isLocating, setIsLocating] = useState(false);
  const [locateError, setLocateError] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const useCurrentLocation = (silent: boolean) => {
    if (!navigator.geolocation) {
      if (!silent) setLocateError("Couldn't get your location. Enter coordinates manually below.");
      return;
    }
    setIsLocating(true);
    if (!silent) setLocateError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude.toFixed(6));
        setLongitude(pos.coords.longitude.toFixed(6));
        setIsLocating(false);
      },
      () => {
        if (!silent) setLocateError("Couldn't get your precise location. Enter coordinates manually below.");
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    useCurrentLocation(true);
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber || phoneNumber.length !== 10) {
      setError("Please enter a valid 10-digit phone number");
      return;
    }
    if (!restaurantName) {
      setError("Please enter your restaurant name");
      return;
    }
    if (!latitude || !longitude) {
      setError("Please set your restaurant's location");
      return;
    }
    setError("");
    setIsSubmitting(true);
    try {
      await completeGoogleRestaurantProfile({
        phoneNumber,
        restaurantName,
        address,
        latitude: Number(latitude),
        longitude: Number(longitude),
      });
      await checkAuth();
      router.push("/restaurant");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to complete profile");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-sm mx-auto">
      <div className="flex flex-col items-center mb-8">
        <div className="h-11 w-11 rounded-2xl flex items-center justify-center" style={{ backgroundColor: "#F8C400" }}>
          <UtensilsCrossed size={26} className="text-black" />
        </div>
        <h1 className="mt-3 text-[28px] font-extrabold tracking-tight" style={{ color: "#2B2118" }}>
          Set up your restaurant
        </h1>
        <p className="mt-2 text-[15px] text-center" style={{ color: "#5B5147" }}>
          Google doesn&apos;t share these details, so we need them to finish setting up your account.
        </p>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-destructive/10 border border-destructive/30 text-destructive rounded-xl text-sm">
          {error}
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-bold mb-2" style={{ color: "#5B5147" }}>Phone Number</label>
          <Input
            type="tel"
            inputMode="numeric"
            maxLength={10}
            placeholder="98XXXXXXXX"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-bold mb-2" style={{ color: "#5B5147" }}>Restaurant Name</label>
          <Input
            placeholder="Enter your restaurant name"
            value={restaurantName}
            onChange={(e) => setRestaurantName(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-bold mb-2" style={{ color: "#5B5147" }}>Address</label>
          <Input placeholder="Enter your address" value={address} onChange={(e) => setAddress(e.target.value)} />
        </div>

        <div className="flex items-center justify-between">
          <label className="text-sm font-bold" style={{ color: "#2B2118" }}>Coordinates</label>
          <button
            type="button"
            onClick={() => useCurrentLocation(false)}
            disabled={isLocating}
            className="flex items-center gap-1.5 text-sm font-bold disabled:opacity-50"
            style={{ color: "#9C6B00" }}
          >
            {isLocating ? <Loader2 size={14} className="animate-spin" /> : <LocateFixed size={16} />}
            {isLocating ? "Locating…" : "Use my location"}
          </button>
        </div>
        {locateError && <p className="text-xs" style={{ color: "#B3261E" }}>{locateError}</p>}
        <div className="grid grid-cols-2 gap-3">
          <Input placeholder="e.g. 27.7172" value={latitude} onChange={(e) => setLatitude(e.target.value)} />
          <Input placeholder="e.g. 85.3240" value={longitude} onChange={(e) => setLongitude(e.target.value)} />
        </div>

        <Button type="submit" disabled={isSubmitting} className="w-full h-14 text-lg">
          {isSubmitting ? "Saving..." : "Continue"}
        </Button>
      </form>
    </div>
  );
}
