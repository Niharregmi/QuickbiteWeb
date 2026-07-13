import Link from "next/link";
import { Logo } from "@/app/components/ui/logo";
import { UtensilsCrossed, Store } from "lucide-react";

export default function SignupPage() {
  return (
    <main className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-sm rounded-3xl bg-card p-8 shadow-[0_8px_30px_rgba(33,26,20,0.08)] text-center">
        <div className="flex justify-center mb-6">
          <Logo size="sm" />
        </div>

        <h1 className="text-2xl font-bold text-foreground">Create your account</h1>
        <p className="text-sm text-muted-foreground mt-1 mb-8">How do you want to use QuickBite?</p>

        <div className="flex flex-col gap-3">
          <Link
            href="/signup/customer"
            className="flex items-center gap-4 rounded-2xl border border-border bg-card px-5 py-4 text-left hover:border-primary hover:shadow-sm transition"
          >
            <div className="h-11 w-11 shrink-0 rounded-xl bg-muted flex items-center justify-center">
              <UtensilsCrossed size={20} className="text-primary-dark" />
            </div>
            <div>
              <p className="font-semibold text-foreground">Continue as Customer</p>
              <p className="text-xs text-muted-foreground">Order food from restaurants near you</p>
            </div>
          </Link>

          <Link
            href="/signup/restaurant"
            className="flex items-center gap-4 rounded-2xl border border-border bg-card px-5 py-4 text-left hover:border-primary hover:shadow-sm transition"
          >
            <div className="h-11 w-11 shrink-0 rounded-xl bg-muted flex items-center justify-center">
              <Store size={20} className="text-primary-dark" />
            </div>
            <div>
              <p className="font-semibold text-foreground">Continue as Restaurant</p>
              <p className="text-xs text-muted-foreground">List your restaurant and manage orders</p>
            </div>
          </Link>
        </div>

        <p className="text-sm text-center mt-8 text-muted-foreground">
          Already have an account?{" "}
          <Link className="font-semibold text-primary-dark hover:underline" href="/login">
            Sign In
          </Link>
        </p>
      </div>
    </main>
  );
}
