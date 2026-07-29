"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import CompleteRestaurantProfileForm from "@/app/(auth)/components/CompleteRestaurantProfileForm";
import AuthShell from "@/app/components/auth/AuthShell";
import { useAuth } from "@/lib/contexts/AuthContext";

export default function CompleteRestaurantProfilePage() {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace("/login/restaurant");
    }
  }, [loading, isAuthenticated, router]);

  if (loading || !isAuthenticated) return null;

  return (
    <AuthShell tagline="Bring your restaurant online and manage every order in real time.">
      <CompleteRestaurantProfileForm />
    </AuthShell>
  );
}
