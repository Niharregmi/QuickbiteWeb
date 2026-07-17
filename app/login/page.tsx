import LoginForm from "../(auth)/components/LoginForm";
import AuthShell from "@/app/components/auth/AuthShell";

export default function LoginPage() {
  return (
    <AuthShell tagline="Welcome back. Your next meal is a few taps away.">
      <LoginForm />
    </AuthShell>
  );
}
