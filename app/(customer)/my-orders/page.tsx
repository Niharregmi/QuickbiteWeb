"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getMyOrders,
  cancelOrder,
  isDeliveredStatus,
  CANCELLATION_FEE_RATE,
  CUSTOMER_CANCELLABLE_STATUSES,
  type Order,
} from "@/lib/api/orders";
import PageTransition from "@/app/components/motion/PageTransition";
import { StaggerGrid, StaggerItem } from "@/app/components/motion/StaggerGrid";
import { ReceiptText } from "lucide-react";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-muted text-muted-foreground",
  placed: "bg-muted text-muted-foreground",
  prep: "bg-primary/10 text-primary-dark",
  cooking: "bg-primary/10 text-primary-dark",
  ready: "bg-primary/10 text-primary-dark",
  completed: "bg-primary/10 text-primary-dark",
  cancelled: "bg-destructive/10 text-destructive",
  no_show: "bg-destructive/10 text-destructive",
};

export default function MyOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"active" | "delivered">("active");
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const load = () => {
    getMyOrders()
      .then((res) => setOrders(res.data))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed to load orders"))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleCancel = async (order: Order) => {
    const isFree = order.status === "pending";
    const fee = isFree ? 0 : Math.round(order.totalToken * CANCELLATION_FEE_RATE * 100) / 100;
    const forfeited = isFree ? 0 : Math.round((order.totalToken + fee) * 100) / 100;
    const message = isFree
      ? "Cancel this order?\n\nThe restaurant hasn't accepted this order yet, so cancelling now is free."
      : `Cancel this order?\n\nYou already paid Rs. ${order.totalToken.toFixed(2)} in tokens for this order. Cancelling now forfeits that amount plus a 15% cancellation fee (Rs. ${fee.toFixed(2)}) — a total of Rs. ${forfeited.toFixed(2)}, non-refundable.`;
    if (!confirm(message)) return;

    setCancellingId(order.id);
    setError("");
    try {
      const res = await cancelOrder(order.id);
      setOrders((prev) => prev.map((o) => (o.id === order.id ? res.data : o)));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to cancel order");
    } finally {
      setCancellingId(null);
    }
  };

  const visibleOrders = orders.filter((o) => (tab === "delivered" ? isDeliveredStatus(o.status) : !isDeliveredStatus(o.status)));

  return (
    <PageTransition>
      <h1 className="text-2xl font-bold text-foreground mb-4">My Orders</h1>

        <div className="flex gap-2 bg-muted rounded-2xl p-1 w-fit">
          {(["active", "delivered"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-1.5 rounded-xl text-sm font-semibold transition ${
                tab === t ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
              }`}
            >
              {t === "active" ? "Active" : "Delivered"}
            </button>
          ))}
        </div>

        {loading && <p className="text-muted-foreground text-sm">Loading orders...</p>}
        {error && (
          <div className="p-3 bg-destructive/10 border border-destructive/30 text-destructive rounded-xl text-sm">
            {error}
          </div>
        )}
        {!loading && !error && visibleOrders.length === 0 && (
          <div className="bg-card rounded-3xl shadow-[0_4px_16px_rgba(33,26,20,0.05)] p-8 text-center">
            <ReceiptText size={28} className="mx-auto text-muted-foreground mb-2" />
            <p className="text-muted-foreground">
              {tab === "active" ? "You have no active orders." : "No delivered orders yet."}
            </p>
            {tab === "active" && (
              <Link href="/restaurants" className="text-primary-dark text-sm font-semibold hover:underline mt-2 inline-block">
                Browse restaurants
              </Link>
            )}
          </div>
        )}

        <StaggerGrid className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleOrders.map((order) => {
            const restaurant = typeof order.restaurant === "object" ? order.restaurant : null;
            const canCancel = tab === "active" && CUSTOMER_CANCELLABLE_STATUSES.includes(order.status);
            return (
              <StaggerItem key={order.id}>
                <div className="h-full bg-card rounded-2xl shadow-[0_2px_8px_rgba(33,26,20,0.04)] p-5 space-y-3 hover:shadow-md transition-shadow">
                  <Link href={`/my-orders/${order.id}`} className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground truncate">
                        {restaurant?.name || "Order"} #{order.id.slice(-6)}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {order.items.length} item{order.items.length !== 1 ? "s" : ""} · Rs. {order.totalPrice}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full ${
                        STATUS_STYLES[order.status] || "bg-muted text-muted-foreground"
                      }`}
                    >
                      {order.statusLabel}
                    </span>
                  </Link>
                  {canCancel && (
                    <button
                      onClick={() => handleCancel(order)}
                      disabled={cancellingId === order.id}
                      className="text-xs font-semibold text-destructive hover:underline disabled:opacity-50"
                    >
                      {cancellingId === order.id ? "Cancelling..." : "Cancel Order"}
                    </button>
                  )}
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
    </PageTransition>
  );
}
