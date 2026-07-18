import ForgotPasswordForm from "@/app/(auth)/components/ForgotPasswordForm";
import AuthShell from "@/app/components/auth/AuthShell";

export default function ForgotPasswordPage() {
  return (
    <AuthShell tagline="We'll get you back into your account.">
      <ForgotPasswordForm variant="customer" />
    </AuthShell>
  );
}
