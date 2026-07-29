"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import GlobalNav from "@/app/components/navigation/GlobalNav";
import { Button } from "@/app/components/ui/button";
import { XCircle } from "lucide-react";

const ESEWA_PENDING_ORDER_KEY = "quickbite_esewa_pending_order";

// eSewa redirects here if the payment was cancelled or failed. "Try Again"
// restarts the whole initiate-and-redirect flow from the pending-approval page.
export default function EsewaFailurePage() {
  const router = useRouter();
  const [orderId, setOrderId] = useState<string | null>(null);

  useEffect(() => {
    setOrderId(window.localStorage.getItem(ESEWA_PENDING_ORDER_KEY));
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <GlobalNav />
      <div className="p-6 max-w-md mx-auto">
        <div className="bg-card rounded-3xl shadow-[0_4px_16px_rgba(33,26,20,0.06)] p-8 text-center space-y-4">
          <XCircle size={28} className="mx-auto text-destructive" />
          <h1 className="text-lg font-bold text-foreground">Payment failed or cancelled</h1>
          <p className="text-sm text-muted-foreground">
            Your order is still saved and waiting for payment. You can try again.
          </p>
          <Button
            onClick={() => router.push(orderId ? `/checkout/pending/${orderId}` : "/my-orders")}
            className="w-full"
          >
            Try Again
          </Button>
        </div>
      </div>
    </div>
  );
}
