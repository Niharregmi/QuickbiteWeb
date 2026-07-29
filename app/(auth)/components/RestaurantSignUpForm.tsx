"use client";

import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Checkbox } from "@/app/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { restaurantSignUpSchema, type RestaurantSignUpFormData } from "./schema";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, UtensilsCrossed, ArrowLeft } from "lucide-react";
import GoogleAuthButton from "@/app/components/auth/GoogleAuthButton";

// Step 1 of quickdine's two-step restaurant signup: business details only.
// No API call happens here -- "Continue" hands the values to step 2
// (location setup), which is where POST /restaurants/register actually fires.
export default function RestaurantSignUpForm({
  onContinue,
}: {
  onContinue: (data: RestaurantSignUpFormData) => void;
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [agreeError, setAgreeError] = useState("");
  const router = useRouter();
  const { register, handleSubmit, formState: { errors } } = useForm<RestaurantSignUpFormData>({
    resolver: zodResolver(restaurantSignUpSchema),
  });

  const onSubmit = (data: RestaurantSignUpFormData) => {
    if (!agreed) {
      setAgreeError("Please agree to Terms of Service");
      return;
    }
    setAgreeError("");
    onContinue(data);
  };

  return (
    <div className="w-full max-w-sm mx-auto">
      <button
        onClick={() => (window.history.length > 1 ? router.back() : router.replace("/signup"))}
        aria-label="Back"
        className="mb-2 -ml-2 h-9 w-9 flex items-center justify-center"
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
          Set up your restaurant on QuickDine.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <label className="block text-sm font-bold mb-2" style={{ color: "#5B5147" }}>Restaurant Name</label>
          <Input placeholder="Enter your restaurant name" {...register("restaurantName")} />
          {errors.restaurantName && <p className="text-destructive text-xs mt-1">{errors.restaurantName.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-bold mb-2" style={{ color: "#5B5147" }}>Business Email</label>
          <Input type="email" placeholder="Enter your business email" {...register("email")} />
          {errors.email && <p className="text-destructive text-xs mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-bold mb-2" style={{ color: "#5B5147" }}>Phone Number</label>
          <Input type="tel" inputMode="numeric" maxLength={10} placeholder="98XXXXXXXX" {...register("phoneNumber")} />
          {errors.phoneNumber && <p className="text-destructive text-xs mt-1">{errors.phoneNumber.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-bold mb-2" style={{ color: "#5B5147" }}>Password</label>
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="Create a strong password"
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
          {errors.password ? (
            <p className="text-destructive text-xs mt-1">{errors.password.message}</p>
          ) : (
            <p className="text-muted-foreground text-xs mt-1">
              At least 8 characters, with one capital letter, one number, and one special character.
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-bold mb-2" style={{ color: "#5B5147" }}>Confirm Password</label>
          <div className="relative">
            <Input
              type={showConfirm ? "text" : "password"}
              placeholder="Re-enter your password"
              className="pr-10"
              {...register("confirmPassword")}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              tabIndex={-1}
            >
              {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="text-destructive text-xs mt-1">{errors.confirmPassword.message}</p>
          )}
        </div>

        <label className="flex items-start gap-2 text-sm" style={{ color: "#3D3126" }}>
          <Checkbox checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5" />
          <span>I agree to the Terms of Service and Privacy Policy.</span>
        </label>
        {agreeError && <p className="text-destructive text-xs">{agreeError}</p>}

        <Button type="submit" className="w-full h-14 text-lg">
          Continue
        </Button>
      </form>

      <div className="flex items-center gap-3 my-8">
        <div className="h-px flex-1" style={{ backgroundColor: "#E7DCCB" }} />
        <span className="text-sm font-bold" style={{ color: "#5B5147" }}>OR</span>
        <div className="h-px flex-1" style={{ backgroundColor: "#E7DCCB" }} />
      </div>

      <GoogleAuthButton intent="restaurant" />

      <p className="text-center mt-5">
        <Link className="font-bold text-[15px]" style={{ color: "#9B7300" }} href="/login/restaurant">
          Already have a restaurant account? Sign In
        </Link>
      </p>
    </div>
  );
}
