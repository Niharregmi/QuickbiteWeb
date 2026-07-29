"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { completeProfile } from "@/lib/api/auth";
import { useAuth } from "@/lib/contexts/AuthContext";
import { UtensilsCrossed } from "lucide-react";

export default function CompleteProfileForm() {
  const router = useRouter();
  const { user, checkAuth } = useAuth();
  const showAddress = user?.role !== "admin";
  const [phoneNumber, setPhoneNumber] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber || phoneNumber.length !== 10) {
      setError("Please enter a valid 10-digit phone number");
      return;
    }
    if (showAddress && !address) {
      setError("Please enter your address");
      return;
    }
    setError("");
    setIsSubmitting(true);
    try {
      await completeProfile({ phoneNumber, address: showAddress ? address : undefined });
      await checkAuth();
      router.push(user?.role === "admin" ? "/admin" : "/dashboard");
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
          One more step
        </h1>
        <p className="mt-2 text-[15px] text-center" style={{ color: "#5B5147" }}>
          Google doesn&apos;t share your phone number, so we need it to finish setting up your account.
        </p>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-destructive/10 border border-destructive/30 text-destructive rounded-xl text-sm">
          {error}
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-5">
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

        {showAddress && (
          <div>
            <label className="block text-sm font-bold mb-2" style={{ color: "#5B5147" }}>Address</label>
            <Input
              placeholder="Enter your address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>
        )}

        <Button type="submit" disabled={isSubmitting} className="w-full h-14 text-lg">
          {isSubmitting ? "Saving..." : "Continue"}
        </Button>
      </form>
    </div>
  );
}
