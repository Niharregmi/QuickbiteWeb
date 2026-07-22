"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import GlobalNav from "@/app/components/navigation/GlobalNav";
import { Button } from "@/app/components/ui/button";
import { verifyEsewaPayment } from "@/lib/api/payments";
import { useCart } from "@/lib/contexts/CartContext";
import { Loader2, XCircle } from "lucide-react";

const ESEWA_PENDING_ORDER_KEY = "quickbite_esewa_pending_order";

// eSewa redirects here after a successful payment. The redirect itself isn't
// trusted -- we re-verify with the backend, which re-checks eSewa's status API,
// before clearing the cart (the only place in the app the cart auto-clears).
export default function EsewaSuccessPage() {
  const router = useRouter();
  const { clearCart } = useCart();
  const [status, setStatus] = useState<"verifying" | "failed">("verifying");
  const [error, setError] = useState("");

  useEffect(() => {
    const orderId = window.localStorage.getItem(ESEWA_PENDING_ORDER_KEY);
    if (!orderId) {
      setStatus("failed");
      setError("We couldn't find the order to verify. Please check My Orders.");
      return;
    }

    verifyEsewaPayment(orderId)
      .then((res) => {
        if (res.paid) {
          window.localStorage.removeItem(ESEWA_PENDING_ORDER_KEY);
          clearCart();
          router.replace(`/my-orders/${orderId}`);
        } else {
          setStatus("failed");
          setError("Payment could not be confirmed yet. Please try again.");
        }
      })
      .catch((err: unknown) => {
        setStatus("failed");
        setError(err instanceof Error ? err.message : "Failed to verify payment");
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on mount
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <GlobalNav />
      <div className="p-6 max-w-md mx-auto">
        <div className="bg-card rounded-3xl shadow-[0_4px_16px_rgba(33,26,20,0.06)] p-8 text-center space-y-4">
          {status === "verifying" ? (
            <>
              <Loader2 size={28} className="mx-auto animate-spin text-primary-dark" />
              <h1 className="text-lg font-bold text-foreground">Confirming your payment&hellip;</h1>
            </>
          ) : (
            <>
              <XCircle size={28} className="mx-auto text-destructive" />
              <h1 className="text-lg font-bold text-foreground">Couldn&apos;t confirm payment</h1>
              <p className="text-sm text-muted-foreground">{error}</p>
              <Button onClick={() => router.push("/my-orders")} className="w-full">
                Go to My Orders
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
