"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { GoogleLogin } from "@react-oauth/google";
import { googleAuth, type GoogleAuthIntent } from "@/lib/api/auth";
import { useAuth } from "@/lib/contexts/AuthContext";

function dashboardForRole(role: string) {
  if (role === "admin") return "/admin";
  if (role === "restaurant") return "/restaurant";
  return "/dashboard";
}

export default function GoogleAuthButton({ intent }: { intent: GoogleAuthIntent }) {
  const [error, setError] = useState("");
  const router = useRouter();
  const { checkAuth } = useAuth();

  return (
    <div className="w-full">
      {error && <p className="text-destructive text-xs mb-2 text-center">{error}</p>}
      <div className="flex justify-center">
        <GoogleLogin
          onError={() => setError("Google sign-in failed. Please try again.")}
          onSuccess={async (credentialResponse) => {
            setError("");
            if (!credentialResponse.credential) {
              setError("Google sign-in failed. Please try again.");
              return;
            }
            try {
              const response = await googleAuth(credentialResponse.credential, intent);
              Cookies.set("token", response.token, { expires: 7 });
              await checkAuth();

              if (!response.profileComplete) {
                router.push(response.user.role === "restaurant" ? "/complete-profile/restaurant" : "/complete-profile");
                return;
              }
              router.push(dashboardForRole(response.user.role));
            } catch (err: unknown) {
              setError(err instanceof Error ? err.message : "Google sign-in failed");
            }
          }}
        />
      </div>
    </div>
  );
}
