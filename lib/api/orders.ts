import Cookies from "js-cookie";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:5000/api/v1";

export const ORDER_STATUSES = [
  "placed",
  "prep",
  "cooking",
  "ready",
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
  restaurantLocation: { latitude: number; longitude: number };
  distanceMeters: number | null;
  lastLocationUpdate: string | null;
  createdAt: string;
  updatedAt: string;
}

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

export const updateOrderStatus = async (id: string, status: OrderStatus) => {
  const res = await fetch(`${BASE_URL}/orders/${id}/status`, {
    method: "PATCH",
    headers: authHeaders(),
    body: JSON.stringify({ status }),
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

export const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  placed: ["prep", "cancelled"],
  prep: ["cooking", "cancelled"],
  cooking: ["ready", "cancelled"],
  ready: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
  no_show: [],
};
