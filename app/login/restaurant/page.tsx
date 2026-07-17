import RestaurantLoginForm from "@/app/(auth)/components/RestaurantLoginForm";
import AuthShell from "@/app/components/auth/AuthShell";

export default function RestaurantLoginPage() {
  return (
    <AuthShell tagline="Run your kitchen queue from one clean dashboard.">
      <RestaurantLoginForm />
    </AuthShell>
  );
}
