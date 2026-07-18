"use client";

import { useState } from "react";
import RestaurantSignUpForm from "@/app/(auth)/components/RestaurantSignUpForm";
import RestaurantLocationSetupForm from "@/app/(auth)/components/RestaurantLocationSetupForm";
import AuthShell from "@/app/components/auth/AuthShell";
import type { RestaurantSignUpFormData } from "@/app/(auth)/components/schema";

export default function RestaurantSignupPage() {
  // Two-step flow lifted into this shared parent (in-memory only -- the
  // password is never written to sessionStorage/the URL) so step 2 can
  // perform the real registration call with step 1's values.
  const [step1, setStep1] = useState<RestaurantSignUpFormData | null>(null);

  return (
    <AuthShell tagline="Bring your restaurant online and manage every order in real time.">
      {step1 ? (
        <RestaurantLocationSetupForm step1={step1} onBack={() => setStep1(null)} />
      ) : (
        <RestaurantSignUpForm onContinue={setStep1} />
      )}
    </AuthShell>
  );
}
