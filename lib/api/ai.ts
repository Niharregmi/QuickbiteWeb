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

// POST /api/v1/ai/recommendations -> "You might also like" strip on checkout.
// Failures are swallowed by the caller (empty list) so a broken AI backend
// never blocks checkout, mirroring the Flutter client's behavior.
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
