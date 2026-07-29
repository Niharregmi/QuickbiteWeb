import Cookies from "js-cookie";
import { API_BASE_URL as BASE_URL } from "../config";

export interface MenuRecommendation {
  id: string;
  name: string;
  description: string | null;
  price: number;
  tokenPrice: number;
  category: string;
  image: string | null;
  reason: string;
}

export const getMenuRecommendations = async (restaurantId: string, cartItemIds: string[]) => {
  const token = Cookies.get("token");
  const res = await fetch(`${BASE_URL}/ai/recommendations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ restaurantId, cartItemIds }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to load recommendations");
  return data as { success: boolean; data: MenuRecommendation[] };
};
