"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { restaurantLocationSchema, type RestaurantLocationFormData, type RestaurantSignUpFormData } from "./schema";
import Link from "next/link";
import { registerRestaurant } from "@/lib/api/auth";
import { UtensilsCrossed, ArrowLeft, Loader2, LocateFixed, MailCheck } from "lucide-react";

export default function RestaurantLocationSetupForm({
  step1,
  onBack,
}: {
  step1: RestaurantSignUpFormData;
  onBack: () => void;
}) {
  const [isLocating, setIsLocating] = useState(false);
  const [locateError, setLocateError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<RestaurantLocationFormData>({
    resolver: zodResolver(restaurantLocationSchema),
  });

  const useCurrentLocation = (silent: boolean) => {
    if (!navigator.geolocation) {
      if (!silent) setLocateError("Couldn't get your location. Enter coordinates manually below.");
      return;
    }
    setIsLocating(true);
    if (!silent) setLocateError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setValue("latitude", pos.coords.latitude.toFixed(6));
        setValue("longitude", pos.coords.longitude.toFixed(6));
        setIsLocating(false);
      },
      (error) => {
        if (!silent) {
          let msg = "Couldn't get your precise location.";
          if (error.code === error.PERMISSION_DENIED) {
            msg = "Permission denied. Please allow location access.";
          } else if (error.code === error.POSITION_UNAVAILABLE) {
            msg = "Location unavailable.";
          } else if (error.code === error.TIMEOUT) {
            msg = "Location request timed out after 10 seconds.";
          }
          setLocateError(`${msg} Please enter your precise coordinates manually below.`);
        }
        setIsLocating(false);
      },
      // 10-second timeout. If we can't get a highly accurate GPS read in 10s, fail cleanly.
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // Auto-attempt silently on mount, matching quickdine's exact behavior.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    useCurrentLocation(true);
  }, []);

  const onSubmit = async (data: RestaurantLocationFormData) => {
    setIsSubmitting(true);
    setSubmitError("");
    try {
      await registerRestaurant({
        fullName: step1.restaurantName,
        email: step1.email,
        phoneNumber: step1.phoneNumber,
        password: step1.password,
        restaurantName: step1.restaurantName,
        latitude: Number(data.latitude),
        longitude: Number(data.longitude),
      });
      setSuccess(true);
    } catch (error: unknown) {
      setSubmitError(error instanceof Error ? error.message : "Registration failed");
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="w-full max-w-sm mx-auto text-center">
        <div className="flex justify-center mb-4">
          <div className="h-11 w-11 rounded-2xl flex items-center justify-center" style={{ backgroundColor: "#F8C400" }}>
            <MailCheck size={24} className="text-black" />
          </div>
        </div>
        <h1 className="text-2xl font-bold" style={{ color: "#2B2118" }}>Check your email</h1>
        <p className="mt-2 text-base" style={{ color: "#5B5147" }}>
          We sent a verification link to your inbox. Click it to activate your restaurant account, then sign in.
        </p>
        <Link
          href="/login/restaurant"
          className="inline-flex h-14 items-center justify-center rounded-2xl px-6 mt-6 text-base font-bold bg-primary text-primary-foreground"
        >
          Go to Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm mx-auto">
      <button
        onClick={onBack}
        disabled={isSubmitting}
        aria-label="Back"
        className="mb-2 -ml-2 h-9 w-9 flex items-center justify-center disabled:opacity-40"
        style={{ color: "#2B2118" }}
      >
        <ArrowLeft size={20} />
      </button>

      <div className="flex flex-col items-center mb-8">
        <div className="h-11 w-11 rounded-2xl flex items-center justify-center" style={{ backgroundColor: "#F8C400" }}>
          <UtensilsCrossed size={26} className="text-black" />
        </div>
        <span className="mt-3 text-[28px] font-extrabold tracking-tight" style={{ color: "#2B2118" }}>
          QuickDine
        </span>
        <p className="mt-2 text-[15px]" style={{ color: "#5B5147" }}>
          Set your restaurant&apos;s location.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
        <p className="text-xs leading-relaxed" style={{ color: "#5B5147" }}>
          This is what customers will use to time their pre-orders to your restaurant. Use the
          button above for a precise reading, or type coordinates in yourself — either way works.
        </p>
        {locateError && <p className="text-xs" style={{ color: "#B3261E" }}>{locateError}</p>}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Input placeholder="e.g. 27.7172" {...register("latitude")} />
            {errors.latitude && <p className="text-destructive text-xs mt-1">{errors.latitude.message}</p>}
          </div>
          <div>
            <Input placeholder="e.g. 85.3240" {...register("longitude")} />
            {errors.longitude && <p className="text-destructive text-xs mt-1">{errors.longitude.message}</p>}
          </div>
        </div>

        {submitError && <p className="text-center text-sm" style={{ color: "#B3261E" }}>{submitError}</p>}

        <Button type="submit" disabled={isSubmitting} className="w-full h-14 text-lg">
          {isSubmitting ? "Creating Account..." : "Confirm & Create Account"}
        </Button>
      </form>
    </div>
  );
}
