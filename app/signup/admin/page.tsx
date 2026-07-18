import AdminRequestSignUpForm from "@/app/(auth)/components/AdminRequestSignUpForm";
import AuthShell from "@/app/components/auth/AuthShell";

export default function AdminRequestSignupPage() {
  return (
    <AuthShell tagline="Request admin access to help run QuickDine.">
      <AdminRequestSignUpForm />
    </AuthShell>
  );
}
