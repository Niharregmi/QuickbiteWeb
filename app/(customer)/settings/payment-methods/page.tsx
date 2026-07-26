"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/contexts/AuthContext";
import { CheckCircle2, Wallet } from "lucide-react";

const ESEWA_PREF_KEY = "quickbite_payment_method";

export default function PaymentMethodsPage() {
  const { user, loading } = useAuth();
  const [selected, setSelected] = useState("esewa");

  useEffect(() => {
    const stored = window.localStorage.getItem(ESEWA_PREF_KEY);
    if (stored) setSelected(stored);
  }, []);

  const select = (method: string) => {
    setSelected(method);
    window.localStorage.setItem(ESEWA_PREF_KEY, method);
  };

  if (loading) return <p className="text-muted-foreground text-sm">Loading...</p>;
  if (!user) return <p className="text-destructive text-sm">Failed to load user details.</p>;

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Payment Methods</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Choose how you&apos;d like to pay the token amount when pre-ordering.
        </p>
      </div>

      <button
        onClick={() => select("esewa")}
        className={`w-full flex items-center justify-between gap-4 rounded-2xl border p-5 text-left transition-colors ${
          selected === "esewa" ? "border-primary bg-primary/5" : "border-border bg-card hover:bg-muted/40"
        }`}
      >
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: "#60BB46" }}>
            <Wallet size={22} className="text-white" />
          </div>
          <div>
            <p className="font-semibold text-foreground">eSewa</p>
            <p className="text-xs text-muted-foreground mt-0.5">Pay securely via eSewa digital wallet</p>
          </div>
        </div>
        {selected === "esewa" && <CheckCircle2 size={22} className="text-primary shrink-0" />}
      </button>

      <p className="text-xs text-muted-foreground">
        More payment methods will be added soon.
      </p>
    </div>
  );
}
