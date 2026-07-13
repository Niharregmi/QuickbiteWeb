"use client";

import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Logo } from "@/app/components/ui/logo";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { restaurantSignUpSchema, type RestaurantSignUpFormData } from "./schema";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { registerRestaurant } from "@/lib/api/auth";
import { Eye, EyeOff, ArrowLeft, LocateFixed } from "lucide-react";

export default function RestaurantSignUpForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [locating, setLocating] = useState(false);
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<RestaurantSignUpFormData>({
    resolver: zodResolver(restaurantSignUpSchema),
  });

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setServerError("Geolocation is not supported in this browser. Enter coordinates manually.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setValue("latitude", String(pos.coords.latitude));
        setValue("longitude", String(pos.coords.longitude));
        setLocating(false);
      },
      () => {
        setServerError("Couldn't get your location. Enter coordinates manually.");
        setLocating(false);
      }
    );
  };

  const onSubmit = async (data: RestaurantSignUpFormData) => {
    setIsLoading(true);
    setServerError("");
    try {
      await registerRestaurant({
        fullName: data.fullName,
        email: data.email,
        password: data.password,
        phoneNumber: data.phoneNumber,
        restaurantName: data.restaurantName,
        address: data.address,
        latitude: Number(data.latitude),
        longitude: Number(data.longitude),
      });
      router.push("/login");
    } catch (error: unknown) {
      setServerError(error instanceof Error ? error.message : "Registration failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-sm rounded-3xl bg-card p-8 shadow-[0_8px_30px_rgba(33,26,20,0.08)]">
      <Link
        href="/signup"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground mb-4"
      >
        <ArrowLeft size={14} />
        Back
      </Link>

      <div className="flex justify-center mb-6">
        <Logo size="sm" />
      </div>

      <h1 className="text-2xl font-bold text-center text-foreground">Register your restaurant</h1>
      <p className="text-sm text-center text-muted-foreground mt-1 mb-6">Start receiving orders on QuickBite</p>

      {serverError && (
        <div className="mb-4 p-3 bg-destructive/10 border border-destructive/30 text-destructive rounded-xl text-sm">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">Owner Full Name</label>
          <Input placeholder="Jane Doe" {...register("fullName")} />
          {errors.fullName && <p className="text-destructive text-xs mt-1">{errors.fullName.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">Email Address</label>
          <Input type="email" placeholder="you@example.com" {...register("email")} />
          {errors.email && <p className="text-destructive text-xs mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">Phone Number</label>
          <Input placeholder="98XXXXXXXX" {...register("phoneNumber")} />
        </div>

        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">Password</label>
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              className="pr-10"
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && <p className="text-destructive text-xs mt-1">{errors.password.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">Confirm Password</label>
          <Input type="password" placeholder="••••••••" {...register("confirmPassword")} />
          {errors.confirmPassword && (
            <p className="text-destructive text-xs mt-1">{errors.confirmPassword.message}</p>
          )}
        </div>

        <div className="h-px bg-border my-2" />

        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">Restaurant Name</label>
          <Input placeholder="Burger House" {...register("restaurantName")} />
          {errors.restaurantName && (
            <p className="text-destructive text-xs mt-1">{errors.restaurantName.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">Address</label>
          <Input placeholder="Street, City" {...register("address")} />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-medium text-muted-foreground">Location</label>
            <button
              type="button"
              onClick={useMyLocation}
              disabled={locating}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary-dark hover:underline disabled:opacity-50"
            >
              <LocateFixed size={13} />
              {locating ? "Locating..." : "Use my location"}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Input
                type="number"
                step="any"
                placeholder="Latitude"
                {...register("latitude")}
              />
              {errors.latitude && <p className="text-destructive text-xs mt-1">{errors.latitude.message}</p>}
            </div>
            <div>
              <Input
                type="number"
                step="any"
                placeholder="Longitude"
                {...register("longitude")}
              />
              {errors.longitude && <p className="text-destructive text-xs mt-1">{errors.longitude.message}</p>}
            </div>
          </div>
        </div>

        <Button type="submit" disabled={isLoading} className="w-full mt-2">
          {isLoading ? "Creating Account..." : "Register Restaurant"}
        </Button>
      </form>

      <p className="text-sm text-center mt-6 text-muted-foreground">
        Already have an account?{" "}
        <Link className="font-semibold text-primary-dark hover:underline" href="/login">
          Sign In
        </Link>
      </p>
    </div>
  );
}
