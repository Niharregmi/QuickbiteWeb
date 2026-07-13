import Cookies from "js-cookie";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:5000/api/v1";

export interface Restaurant {
  id: string;
  owner: string;
  name: string;
  address: string | null;
  description: string | null;
  cuisineType: string | null;
  coverImage: string | null;
  location: { latitude: number; longitude: number };
  isOpen: boolean;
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

export const getRestaurants = async (params: { page?: number; limit?: number; search?: string } = {}) => {
  const query = new URLSearchParams();
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));
  if (params.search) query.set("search", params.search);

  const res = await fetch(`${BASE_URL}/restaurants?${query.toString()}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to load restaurants");
  return data as { success: boolean; data: Restaurant[]; meta: PaginationMeta };
};

export const getRestaurantById = async (id: string) => {
  const res = await fetch(`${BASE_URL}/restaurants/${id}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to load restaurant");
  return data as { success: boolean; data: Restaurant };
};

export const getMyRestaurant = async () => {
  const res = await fetch(`${BASE_URL}/restaurants/me`, { headers: authHeaders() });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to load your restaurant profile");
  return data as { success: boolean; data: Restaurant };
};

export const updateMyRestaurant = async (formData: FormData) => {
  const res = await fetch(`${BASE_URL}/restaurants/me`, {
    method: "PATCH",
    headers: authHeaders(),
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to update restaurant");
  return data as { success: boolean; data: Restaurant };
};
