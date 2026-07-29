import Cookies from "js-cookie";
import { API_BASE_URL as BASE_URL } from "../config";

export const ORDER_STATUSES = [
  "pending",
  "placed",
  "prep",
  "ingredients_prepping",
  "cooking",
  "ready",
  "late",
  "completed",
  "cancelled",
  "no_show",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface OrderItem {
  menuItem: string;
  name: string;
  quantity: number;
  price: number;
  tokenPrice: number;
}

export interface Order {
  id: string;
  customer: string | { _id: string; fullName: string; phoneNumber?: string };
  restaurant: string | { _id: string; name: string; address?: string; coverImage?: string };
  items: OrderItem[];
  totalPrice: number;
  totalToken: number;
  serviceFee: number;
  status: OrderStatus;
  statusLabel: string;
  cancellationFee: number | null;
  cancelledBy: "customer" | "restaurant" | null;
  restaurantLocation: { latitude: number; longitude: number };
  distanceMeters: number | null;
  lastLocationUpdate: string | null;
  restaurantPrepTimeMins: number | null;
  cookingStartedAt: string | null;
  foodFinishedAt: string | null;
  customerManualLate: boolean;
  estimatedArrivalTimeMins?: number;
  createdAt: string;
  updatedAt: string;
}

// Mirrors CANCELLATION_FEE_RATE / CUSTOMER_CANCELLABLE_STATUSES in the backend's order.dto.ts.
export const CANCELLATION_FEE_RATE = 0.15;
export const CUSTOMER_CANCELLABLE_STATUSES: OrderStatus[] = ["pending", "placed", "prep"];
export const isDeliveredStatus = (status: OrderStatus) => status === "completed";

function authHeaders(): Record<string, string> {
  const token = Cookies.get("token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export const createOrder = async (payload: {
  restaurantId: string;
  items: { menuItemId: string; quantity: number }[];
  estimatedArrivalTimeMins?: number;
}) => {
  const res = await fetch(`${BASE_URL}/orders`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to place order");
  return data as { success: boolean; data: Order };
};

export const getMyOrders = async () => {
  const res = await fetch(`${BASE_URL}/orders/me`, { headers: authHeaders() });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to load orders");
  return data as { success: boolean; data: Order[] };
};

export const getRestaurantOrders = async () => {
  const res = await fetch(`${BASE_URL}/orders/restaurant/me`, { headers: authHeaders() });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to load orders");
  return data as { success: boolean; data: Order[] };
};

export const getOrderById = async (id: string) => {
  const res = await fetch(`${BASE_URL}/orders/${id}`, { headers: authHeaders() });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to load order");
  return data as { success: boolean; data: Order };
};

export const updateOrderStatus = async (id: string, status: OrderStatus, restaurantPrepTimeMins?: number, customerManualLate?: boolean) => {
  const res = await fetch(`${BASE_URL}/orders/${id}/status`, {
    method: "PATCH",
    headers: authHeaders(),
    body: JSON.stringify({ status, restaurantPrepTimeMins, customerManualLate }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to update order status");
  return data as { success: boolean; data: Order };
};

export const updateOrderLocation = async (id: string, latitude: number, longitude: number) => {
  const res = await fetch(`${BASE_URL}/orders/${id}/location`, {
    method: "PATCH",
    headers: authHeaders(),
    body: JSON.stringify({ latitude, longitude }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to update location");
  return data as { success: boolean; data: { distanceMeters: number; status: OrderStatus } };
};

export const cancelOrder = async (id: string) => {
  const res = await fetch(`${BASE_URL}/orders/${id}/cancel`, {
    method: "POST",
    headers: authHeaders(),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to cancel order");
  return data as { success: boolean; data: Order };
};

// Restaurant-facing transitions: pending is resolved via Accept (-> placed) / Reject (-> cancelled),
// everything after that advances one step at a time. Mirrors the backend's ORDER_STATUS_TRANSITIONS.
export const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["placed", "cancelled"],
  placed: ["prep", "ingredients_prepping", "cancelled"],
  ingredients_prepping: ["prep", "cooking", "cancelled"],
  prep: ["cooking", "cancelled"],
  cooking: ["ready", "cancelled"],
  ready: ["completed", "late", "cancelled"],
  late: ["completed", "no_show", "cancelled"],
  completed: [],
  cancelled: [],
  no_show: [],
};
