import AdminLoginForm from "@/app/(auth)/components/AdminLoginForm";
import AuthShell from "@/app/components/auth/AuthShell";

export default function AdminLoginPage() {
  return (
    <AuthShell tagline="Manage QuickDine from the admin console.">
      <AdminLoginForm />
    </AuthShell>
  );
}
