"use client";

import { useEffect, useState } from "react";
import {
  getRestaurantOrders,
  updateOrderStatus,
  ORDER_STATUS_TRANSITIONS,
  type Order,
  type OrderStatus,
} from "@/lib/api/orders";

const STATUS_LABELS: Record<OrderStatus, string> = {
  placed: "Order Placed",
  prep: "Restaurant is Preparing",
  cooking: "Cooking",
  ready: "Ready for Pickup",
  completed: "Completed",
  cancelled: "Cancelled",
  no_show: "No Show",
};

export default function RestaurantOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const load = () => {
    getRestaurantOrders()
      .then((res) => setOrders(res.data))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed to load orders"))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const advance = async (order: Order, status: OrderStatus) => {
    setUpdatingId(order.id);
    setError("");
    try {
      const res = await updateOrderStatus(order.id, status);
      setOrders((prev) => prev.map((o) => (o.id === order.id ? res.data : o)));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update order");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Incoming Orders</h1>

      {error && (
        <div className="p-3 bg-destructive/10 border border-destructive/30 text-destructive rounded-xl text-sm">
          {error}
        </div>
      )}

      {loading && <p className="text-muted-foreground text-sm">Loading orders...</p>}
      {!loading && orders.length === 0 && (
        <p className="text-muted-foreground text-sm">No orders yet.</p>
      )}

      <div className="space-y-3">
        {orders.map((order) => {
          const customer = typeof order.customer === "object" ? order.customer : null;
          const nextStatuses = ORDER_STATUS_TRANSITIONS[order.status];
          return (
            <div key={order.id} className="bg-card rounded-2xl shadow-[0_2px_8px_rgba(33,26,20,0.04)] p-5">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="font-semibold text-foreground">
                    Order #{order.id.slice(-6)}{customer ? ` · ${customer.fullName}` : ""}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {order.items.length} item{order.items.length !== 1 ? "s" : ""} · Rs. {order.totalPrice}
                  </p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/10 text-primary-dark">
                  {order.statusLabel}
                </span>
              </div>

              <ul className="text-sm text-muted-foreground mb-3 space-y-0.5">
                {order.items.map((item) => (
                  <li key={item.menuItem}>
                    {item.quantity}× {item.name}
                  </li>
                ))}
              </ul>

              {nextStatuses.length > 0 && (
                <div className="flex gap-2 flex-wrap">
                  {nextStatuses.map((status) => (
                    <button
                      key={status}
                      onClick={() => advance(order, status)}
                      disabled={updatingId === order.id}
                      className={`h-9 px-4 rounded-xl text-xs font-semibold transition disabled:opacity-50 ${
                        status === "cancelled"
                          ? "border border-destructive/30 text-destructive hover:bg-destructive/5"
                          : "bg-gradient-to-br from-primary to-primary-dark text-primary-foreground hover:brightness-105"
                      }`}
                    >
                      {status === "cancelled" ? "Cancel" : `Mark as ${STATUS_LABELS[status]}`}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
