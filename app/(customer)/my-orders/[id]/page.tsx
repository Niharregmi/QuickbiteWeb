"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/app/components/ui/button";
import {
  getOrderById,
  updateOrderLocation,
  cancelOrder,
  CANCELLATION_FEE_RATE,
  CUSTOMER_CANCELLABLE_STATUSES,
  type Order,
  ORDER_STATUSES,
} from "@/lib/api/orders";
import { ArrowLeft, MapPin, CheckCircle2 } from "lucide-react";

const ACTIVE_STATUSES = ["pending", "placed", "prep", "cooking", "ready"];

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sharingLocation, setSharingLocation] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [cancelling, setCancelling] = useState(false);

  const fetchOrder = useCallback(() => {
    return getOrderById(id)
      .then((res) => setOrder(res.data))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed to load order"));
  }, [id]);

  useEffect(() => {
    fetchOrder().finally(() => setLoading(false));
  }, [fetchOrder]);

  useEffect(() => {
    if (!order || !ACTIVE_STATUSES.includes(order.status)) return;
    const interval = setInterval(fetchOrder, 10000);
    return () => clearInterval(interval);
  }, [order, fetchOrder]);

  const shareLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported in this browser.");
      return;
    }
    setLocationError("");
    setSharingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          await updateOrderLocation(id, pos.coords.latitude, pos.coords.longitude);
          await fetchOrder();
        } catch (err: unknown) {
          setLocationError(err instanceof Error ? err.message : "Failed to share location");
        } finally {
          setSharingLocation(false);
        }
      },
      () => {
        setLocationError("Couldn't get your location.");
        setSharingLocation(false);
      },
      // No timeout here would let a desktop without real GPS hardware hang
      // indefinitely waiting for a high-accuracy fix.
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const restaurant = order && typeof order.restaurant === "object" ? order.restaurant : null;
  const statusIndex = order ? ORDER_STATUSES.indexOf(order.status) : -1;
  const timeline = ["placed", "prep", "cooking", "ready", "completed"];

  const handleCancel = async () => {
    if (!order) return;
    const isFree = order.status === "pending";
    const fee = isFree ? 0 : Math.round(order.totalToken * CANCELLATION_FEE_RATE * 100) / 100;
    const forfeited = isFree ? 0 : Math.round((order.totalToken + fee) * 100) / 100;
    const message = isFree
      ? "Cancel this order?\n\nThe restaurant hasn't accepted this order yet, so cancelling now is free."
      : `Cancel this order?\n\nYou already paid Rs. ${order.totalToken.toFixed(2)} in tokens for this order. Cancelling now forfeits that amount plus a 15% cancellation fee (Rs. ${fee.toFixed(2)}) — a total of Rs. ${forfeited.toFixed(2)}, non-refundable.`;
    if (!confirm(message)) return;

    setCancelling(true);
    setError("");
    try {
      const res = await cancelOrder(order.id);
      setOrder(res.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to cancel order");
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="p-6 max-w-xl mx-auto space-y-4">
      <Link
          href="/my-orders"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft size={14} />
          Back to Orders
        </Link>

        {loading && <p className="text-muted-foreground text-sm">Loading...</p>}
        {error && (
          <div className="p-3 bg-destructive/10 border border-destructive/30 text-destructive rounded-xl text-sm">
            {error}
          </div>
        )}

        {order && (
          <>
            <div className="bg-card rounded-3xl shadow-[0_4px_16px_rgba(33,26,20,0.06)] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="text-xl font-bold text-foreground">
                  {restaurant?.name || "Order"} #{order.id.slice(-6)}
                </h1>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/10 text-primary-dark">
                  {order.statusLabel}
                </span>
              </div>

              {order.status !== "cancelled" && order.status !== "no_show" && (
                <div className="flex items-center gap-1">
                  {timeline.map((step, i) => (
                    <div key={step} className="flex-1 flex items-center">
                      <div
                        className={`h-2 flex-1 rounded-full ${
                          i <= statusIndex ? "bg-primary" : "bg-muted"
                        }`}
                      />
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                {order.items.map((item) => (
                  <div key={item.menuItem} className="flex justify-between text-sm">
                    <span className="text-foreground">
                      {item.quantity}× {item.name}
                    </span>
                    <span className="text-muted-foreground">Rs. {item.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-border pt-3 space-y-1 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Service fee</span>
                  <span>Rs. {order.serviceFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-foreground">
                  <span>Total Amount</span>
                  <span>Rs. {order.totalPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-semibold text-primary-dark pt-1">
                  <span>Paid now (token)</span>
                  <span>Rs. {(order.totalToken + order.serviceFee).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Pay at restaurant</span>
                  <span>Rs. {(order.totalPrice - order.totalToken).toFixed(2)}</span>
                </div>
                {order.cancellationFee != null && (
                  <div className="flex justify-between text-destructive">
                    <span>Cancellation fee</span>
                    <span>Rs. {order.cancellationFee.toFixed(2)}</span>
                  </div>
                )}
              </div>

              {order.distanceMeters !== null && ACTIVE_STATUSES.includes(order.status) && (
                <p className="text-xs text-muted-foreground">
                  You&apos;re about {(order.distanceMeters / 1000).toFixed(2)} km from the restaurant.
                </p>
              )}
            </div>

            {ACTIVE_STATUSES.includes(order.status) ? (
              <div className="space-y-2">
                {order.status !== "pending" && order.restaurantLocation && (
                  <Link
                    href={`/my-orders/${order.id}/track`}
                    className="flex items-center justify-center gap-2 w-full h-12 rounded-2xl border border-border text-sm font-semibold text-foreground hover:bg-muted/60"
                  >
                    <MapPin size={16} />
                    Track Order
                  </Link>
                )}
                {order.status !== "pending" && !order.restaurantLocation && (
                  <Button onClick={shareLocation} disabled={sharingLocation} variant="secondary" className="w-full gap-2">
                    <MapPin size={16} />
                    {sharingLocation ? "Sharing location..." : "Share my location"}
                  </Button>
                )}
                {locationError && <p className="text-destructive text-xs">{locationError}</p>}
                {CUSTOMER_CANCELLABLE_STATUSES.includes(order.status) && (
                  <button
                    onClick={handleCancel}
                    disabled={cancelling}
                    className="w-full text-center text-sm font-semibold text-destructive hover:underline disabled:opacity-50 py-2"
                  >
                    {cancelling ? "Cancelling..." : "Cancel Order"}
                  </button>
                )}
              </div>
            ) : (
              order.status === "completed" && (
                <div className="flex items-center gap-2 text-primary-dark text-sm font-medium justify-center">
                  <CheckCircle2 size={16} />
                  Order completed
                </div>
              )
            )}
          </>
        )}
    </div>
  );
}
