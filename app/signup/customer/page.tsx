import CustomerSignUpForm from "@/app/(auth)/components/CustomerSignUpForm";
import AuthShell from "@/app/components/auth/AuthShell";

export default function CustomerSignupPage() {
  return (
    <AuthShell tagline="Create an account and pre-order in seconds.">
      <CustomerSignUpForm />
    </AuthShell>
  );
}
