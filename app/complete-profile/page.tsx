"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import CompleteProfileForm from "@/app/(auth)/components/CompleteProfileForm";
import AuthShell from "@/app/components/auth/AuthShell";
import { useAuth } from "@/lib/contexts/AuthContext";

export default function CompleteProfilePage() {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [loading, isAuthenticated, router]);

  if (loading || !isAuthenticated) return null;

  return (
    <AuthShell tagline="Just a couple more details and you're all set.">
      <CompleteProfileForm />
    </AuthShell>
  );
}
