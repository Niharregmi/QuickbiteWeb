"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/app/components/ui/button";
import { getOrderById, type Order } from "@/lib/api/orders";
import { initiateEsewaPayment, submitToEsewa } from "@/lib/api/payments";
import { Loader2, XCircle } from "lucide-react";

const POLL_INTERVAL_MS = 4000;
const ESEWA_PENDING_ORDER_KEY = "quickbite_esewa_pending_order";

// Mirrors quickdine's OrderPendingApprovalScreen -> PaymentScreen handoff exactly:
// the order is created as `pending` and shows a waiting screen with no payment
// option yet. The instant the restaurant accepts it (status flips to `placed`),
// the app automatically starts the eSewa payment -- there's no manual "Pay"
// button in the reference app, since payment is the direct continuation of
// order acceptance, not a separate step the customer has to remember to do.
export default function OrderPendingApprovalPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [redirecting, setRedirecting] = useState(false);
  const paymentStarted = useRef(false);

  const poll = useCallback(async () => {
    try {
      const res = await getOrderById(id);
      setOrder(res.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load order");
    }
  }, [id]);

  useEffect(() => {
    poll();
    const interval = setInterval(poll, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [poll]);

  useEffect(() => {
    const acceptedStatuses = ["placed", "ingredients_prepping", "prep", "cooking", "ready"];
    if (!order || !acceptedStatuses.includes(order.status) || paymentStarted.current) return;
    paymentStarted.current = true;
    setRedirecting(true);

    const amount = order.totalToken + order.serviceFee;
    initiateEsewaPayment({ orderId: order.id, amount, taxAmount: 0 })
      .then((res) => {
        window.localStorage.setItem(ESEWA_PENDING_ORDER_KEY, order.id);
        submitToEsewa(res.formUrl, res.payload);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Failed to start eSewa payment");
        setRedirecting(false);
        paymentStarted.current = false;
      });
  }, [order]);

  return (
    <div className="p-6 max-w-md mx-auto">
        <div className="bg-card rounded-3xl shadow-[0_4px_16px_rgba(33,26,20,0.06)] p-8 text-center space-y-4">
          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/30 text-destructive rounded-xl text-sm">
              {error}
            </div>
          )}

          {!order && !error && <Loader2 size={28} className="mx-auto animate-spin text-primary-dark" />}

          {order && order.status === "pending" && (
            <>
              <Loader2 size={28} className="mx-auto animate-spin text-primary-dark" />
              <h1 className="text-lg font-bold text-foreground">
                Waiting for the restaurant to confirm your order&hellip;
              </h1>
              <p className="text-sm text-muted-foreground">
                You&apos;ll be taken to payment as soon as they accept.
              </p>
            </>
          )}

          {order && ["placed", "ingredients_prepping", "prep", "cooking", "ready"].includes(order.status) && (
            <>
              <Loader2 size={28} className="mx-auto animate-spin text-primary-dark" />
              <h1 className="text-lg font-bold text-foreground">Order accepted!</h1>
              <p className="text-sm text-muted-foreground">
                {redirecting ? "Redirecting you to eSewa to pay the token amount…" : "Preparing payment…"}
              </p>
            </>
          )}

          {order && order.status === "cancelled" && (
            <>
              <XCircle size={28} className="mx-auto text-destructive" />
              <h1 className="text-lg font-bold text-foreground">The restaurant couldn&apos;t accept this order</h1>
              <p className="text-sm text-muted-foreground">
                This can happen if they&apos;re too busy or an item became unavailable.
              </p>
              <Button onClick={() => router.push("/restaurants")} variant="secondary" className="w-full">
                Go Back
              </Button>
            </>
          )}
        </div>
    </div>
  );
}
