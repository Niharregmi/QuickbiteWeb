import { Suspense } from "react";
import VerifyEmailView from "@/app/(auth)/components/VerifyEmailView";
import AuthShell from "@/app/components/auth/AuthShell";

export default function VerifyEmailPage() {
  return (
    <AuthShell tagline="Almost there — let's confirm it's really you.">
      <Suspense fallback={null}>
        <VerifyEmailView />
      </Suspense>
    </AuthShell>
  );
}
