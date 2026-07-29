import Cookies from "js-cookie";
import { API_BASE_URL as BASE_URL } from "../config";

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

export interface CompleteGoogleRestaurantProfilePayload {
  phoneNumber: string;
  restaurantName: string;
  address?: string;
  latitude: number;
  longitude: number;
}

// POST /api/v1/restaurants/complete-google-profile -> follow-up step after a
// brand-new "Continue with Google" restaurant sign-up, collecting phone
// number + business details Google never provides.
export const completeGoogleRestaurantProfile = async (payload: CompleteGoogleRestaurantProfilePayload) => {
  const res = await fetch(`${BASE_URL}/restaurants/complete-google-profile`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to complete restaurant profile");
  return data as { success: boolean; user: unknown; restaurant: Restaurant };
};
