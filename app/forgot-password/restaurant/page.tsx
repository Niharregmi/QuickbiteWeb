import ForgotPasswordForm from "@/app/(auth)/components/ForgotPasswordForm";
import AuthShell from "@/app/components/auth/AuthShell";

export default function RestaurantForgotPasswordPage() {
  return (
    <AuthShell tagline="We'll get your restaurant account back online.">
      <ForgotPasswordForm variant="restaurant" />
    </AuthShell>
  );
}
