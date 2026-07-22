"use client";

import { useEffect, useState } from "react";
import {
  getRestaurantOrders,
  updateOrderStatus,
  ORDER_STATUS_TRANSITIONS,
  isDeliveredStatus,
  type Order,
  type OrderStatus,
} from "@/lib/api/orders";
import PageTransition from "@/app/components/motion/PageTransition";
import { StaggerGrid, StaggerItem } from "@/app/components/motion/StaggerGrid";
import { AlertTriangle } from "lucide-react";

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Waiting for you to confirm",
  placed: "Confirm Order",
  prep: "Start Cooking",
  ingredients_prepping: "Prep Ingredients",
  cooking: "Mark Ready",
  ready: "Complete Order",
  late: "Complete Order (Late)",
  completed: "Completed",
  cancelled: "Cancelled",
  no_show: "No Show",
};

// The one-step "advance" target for each accepted status, mirroring the
// Flutter owner order-inbox screen (placed->prep->cooking->ready->completed).
const ADVANCE_TARGET: Partial<Record<OrderStatus, OrderStatus>> = {
  placed: "ingredients_prepping",
  ingredients_prepping: "cooking",
  cooking: "ready",
  ready: "completed",
  late: "completed",
};

const PROXIMITY_THRESHOLD_METERS = 2000;

export default function RestaurantOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [tab, setTab] = useState<"active" | "delivered">("active");
  const [acceptingOrder, setAcceptingOrder] = useState<Order | null>(null);
  const [prepTimeInput, setPrepTimeInput] = useState<string>("20");

  const load = () => {
    getRestaurantOrders()
      .then((res) => setOrders(res.data))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed to load orders"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 10000); // 10s short-polling for pseudo-realtime JIT updates
    return () => clearInterval(interval);
  }, []);

  const advance = async (order: Order, status: OrderStatus, extra?: { prepTime?: number; customerManualLate?: boolean }) => {
    setUpdatingId(order.id);
    setError("");
    try {
      const res = await updateOrderStatus(order.id, status, extra?.prepTime, extra?.customerManualLate);
      setOrders((prev) => prev.map((o) => (o.id === order.id ? res.data : o)));
      setAcceptingOrder(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update order");
    } finally {
      setUpdatingId(null);
    }
  };

  const visibleOrders = orders.filter((o) => (tab === "delivered" ? isDeliveredStatus(o.status) : !isDeliveredStatus(o.status)));

  return (
    <PageTransition>
      <h1 className="text-2xl font-bold text-foreground mb-4">Incoming Orders</h1>

      <div className="flex gap-2 bg-muted rounded-2xl p-1 w-fit mb-4">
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

      {error && (
        <div className="p-3 bg-destructive/10 border border-destructive/30 text-destructive rounded-xl text-sm">
          {error}
        </div>
      )}

      {loading && <p className="text-muted-foreground text-sm">Loading orders...</p>}
      {!loading && visibleOrders.length === 0 && (
        <p className="text-muted-foreground text-sm">
          {tab === "active" ? "No active orders." : "No delivered orders yet."}
        </p>
      )}

      <StaggerGrid className="grid gap-4 lg:grid-cols-2">
        {visibleOrders.map((order) => {
          const customer = typeof order.customer === "object" ? order.customer : null;
          const isApproaching =
            order.status === "prep" || order.status === "ingredients_prepping" || order.status === "placed"
              ? (order.distanceMeters != null && order.distanceMeters < PROXIMITY_THRESHOLD_METERS)
              : false;
          
          const jitTriggered =
            (order.status === "placed" || order.status === "ingredients_prepping") &&
            order.estimatedArrivalTimeMins != null &&
            order.restaurantPrepTimeMins != null &&
            order.estimatedArrivalTimeMins - order.restaurantPrepTimeMins <= 0;

          const advanceTarget = ADVANCE_TARGET[order.status];

          return (
            <StaggerItem key={order.id}>
              <div className="h-full bg-card rounded-2xl shadow-[0_2px_8px_rgba(33,26,20,0.04)] p-5 space-y-3">
                {isApproaching && !jitTriggered && tab === "active" && (
                  <div className="flex items-center gap-2 text-xs font-semibold text-primary-dark bg-primary/10 rounded-xl px-3 py-2">
                    <AlertTriangle size={14} />
                    Customer approaching — start cooking soon!
                  </div>
                )}
                
                {jitTriggered && tab === "active" && (
                  <div className="flex items-center gap-2 text-xs font-bold text-destructive-foreground bg-destructive rounded-xl px-3 py-2 animate-pulse">
                    <AlertTriangle size={14} />
                    JIT ALARM: Start Cooking NOW! (ETA &lt; Prep Time)
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-foreground">
                      Order #{order.id.slice(-6)}{customer ? ` · ${customer.fullName}` : ""}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {order.items.length} item{order.items.length !== 1 ? "s" : ""} · Rs. {order.totalPrice}
                      {order.distanceMeters != null && ` · ${(order.distanceMeters / 1000).toFixed(2)} km away`}
                      {order.estimatedArrivalTimeMins != null && ` · Manual ETA: ${order.estimatedArrivalTimeMins} mins`}
                    </p>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/10 text-primary-dark">
                    {order.statusLabel}
                  </span>
                </div>

                <ul className="text-sm text-muted-foreground space-y-0.5">
                  {order.items.map((item) => (
                    <li key={item.menuItem}>
                      {item.quantity}× {item.name}
                    </li>
                  ))}
                </ul>

                {order.status === "pending" ? (
                  <div className="flex gap-2">
                    <button
                      onClick={() => advance(order, "cancelled")}
                      disabled={updatingId === order.id}
                      className="flex-1 h-9 px-4 rounded-xl text-xs font-semibold border border-destructive/30 text-destructive hover:bg-destructive/5 transition disabled:opacity-50"
                    >
                      Reject
                    </button>
                    <button
                      onClick={() => setAcceptingOrder(order)}
                      disabled={updatingId === order.id}
                      className="flex-1 h-9 px-4 rounded-xl text-xs font-semibold bg-primary text-primary-foreground hover:brightness-105 transition disabled:opacity-50"
                    >
                      Accept
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    {advanceTarget && (
                      <button
                        onClick={() => advance(order, jitTriggered ? "cooking" : advanceTarget)}
                        disabled={updatingId === order.id}
                        className={`w-full h-9 px-4 rounded-xl text-xs font-semibold text-primary-foreground hover:brightness-105 transition disabled:opacity-50 ${
                          jitTriggered ? "bg-destructive animate-pulse" : "bg-primary"
                        }`}
                      >
                        {jitTriggered ? "START COOKING" : STATUS_LABELS[order.status]}
                      </button>
                    )}
                    {order.status === "ready" && (
                      <button
                        onClick={() => advance(order, "late", { customerManualLate: true })}
                        disabled={updatingId === order.id}
                        className="w-full h-9 px-4 rounded-xl text-xs font-semibold border border-destructive/30 text-destructive hover:bg-destructive/5 transition disabled:opacity-50"
                      >
                        Customer is not here
                      </button>
                    )}
                  </div>
                )}
              </div>
            </StaggerItem>
          );
        })}
      </StaggerGrid>

      {/* Prep Time Modal */}
      {acceptingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-card p-6 rounded-2xl shadow-xl w-full max-w-sm space-y-4">
            <h3 className="text-lg font-bold">Accept Order #{acceptingOrder.id.slice(-6)}</h3>
            <p className="text-sm text-muted-foreground">Please enter the estimated preparation time (in minutes) for this order.</p>
            <input
              type="number"
              min="1"
              value={prepTimeInput}
              onChange={(e) => setPrepTimeInput(e.target.value)}
              className="w-full px-4 py-2 rounded-xl border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setAcceptingOrder(null)}
                className="flex-1 h-10 px-4 rounded-xl text-sm font-semibold border text-muted-foreground hover:bg-muted"
              >
                Cancel
              </button>
              <button
                onClick={() => advance(acceptingOrder, "placed", { prepTime: parseInt(prepTimeInput, 10) || 20 })}
                disabled={updatingId === acceptingOrder.id}
                className="flex-1 h-10 px-4 rounded-xl text-sm font-semibold bg-primary text-primary-foreground hover:brightness-105"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </PageTransition>
  );
}
