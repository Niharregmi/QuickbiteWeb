import Cookies from "js-cookie";
import { API_BASE_URL as BASE_URL } from "../config";

export interface MenuItem {
  id: string;
  restaurant: string;
  restaurantName?: string;
  name: string;
  description: string | null;
  price: number;
  tokenPrice: number;
  category: string;
  image: string | null;
  isAvailable: boolean;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

function authHeaders(): Record<string, string> {
  const token = Cookies.get("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// GET /api/v1/menu -- aggregate, cross-restaurant browse (public). Powers the
// customer dashboard's "Featured Cafeterias" food-item grid.
export const getAllMenuItems = async (params: { page?: number; limit?: number; search?: string } = {}) => {
  const query = new URLSearchParams();
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));
  if (params.search) query.set("search", params.search);

  const res = await fetch(`${BASE_URL}/menu?${query.toString()}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to load menu items");
  return data as { success: boolean; data: MenuItem[]; meta: PaginationMeta };
};

export const getMenuByRestaurant = async (restaurantId: string) => {
  const res = await fetch(`${BASE_URL}/menu/${restaurantId}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to load menu");
  return data as { success: boolean; data: MenuItem[] };
};

export const getMenuItemById = async (id: string) => {
  const res = await fetch(`${BASE_URL}/menu/item/${id}`, { headers: authHeaders() });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to load menu item");
  return data as { success: boolean; data: MenuItem };
};

export const getMyMenu = async () => {
  const res = await fetch(`${BASE_URL}/menu/me`, { headers: authHeaders() });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to load your menu");
  return data as { success: boolean; data: MenuItem[] };
};

export const createMenuItem = async (formData: FormData) => {
  const res = await fetch(`${BASE_URL}/menu`, {
    method: "POST",
    headers: authHeaders(),
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to create menu item");
  return data as { success: boolean; data: MenuItem };
};

export const updateMenuItem = async (id: string, formData: FormData) => {
  const res = await fetch(`${BASE_URL}/menu/${id}`, {
    method: "PATCH",
    headers: authHeaders(),
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to update menu item");
  return data as { success: boolean; data: MenuItem };
};

export const deleteMenuItem = async (id: string) => {
  const res = await fetch(`${BASE_URL}/menu/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to delete menu item");
  return data as { success: boolean; message: string };
};
