import Cookies from "js-cookie";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:5000/api/v1";

export interface MenuItem {
  id: string;
  restaurant: string;
  name: string;
  description: string | null;
  price: number;
  tokenPrice: number;
  category: string;
  image: string | null;
  isAvailable: boolean;
}

function authHeaders(): Record<string, string> {
  const token = Cookies.get("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const getMenuByRestaurant = async (restaurantId: string) => {
  const res = await fetch(`${BASE_URL}/menu/${restaurantId}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to load menu");
  return data as { success: boolean; data: MenuItem[] };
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
