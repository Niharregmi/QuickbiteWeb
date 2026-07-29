import Cookies from "js-cookie";
import { API_BASE_URL as BASE_URL } from "../config";

export type ReviewTargetType = "restaurant" | "menuItem";

export interface Review {
  id: string;
  reviewerName: string;
  rating: number;
  comment: string | null;
  createdAt: string;
}

function authHeaders(): Record<string, string> {
  const token = Cookies.get("token");
  return token
    ? { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }
    : { "Content-Type": "application/json" };
}

export const getReviews = async (targetType: ReviewTargetType, targetId: string) => {
  const res = await fetch(`${BASE_URL}/reviews?targetType=${targetType}&targetId=${targetId}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to load reviews");
  return data as { success: boolean; data: Review[]; average: number; count: number };
};

// Orders (as plain ids) the current user may still review for this target --
// i.e. a completed order at/containing it that hasn't been reviewed yet.
// An empty array means the review form should stay hidden.
export const getEligibleOrders = async (targetType: ReviewTargetType, targetId: string) => {
  const res = await fetch(`${BASE_URL}/reviews/eligible-orders?targetType=${targetType}&targetId=${targetId}`, {
    headers: authHeaders(),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to check review eligibility");
  return data as { success: boolean; data: string[] };
};

export const createReview = async (payload: {
  targetType: ReviewTargetType;
  targetId: string;
  orderId: string;
  rating: number;
  comment?: string;
}) => {
  const res = await fetch(`${BASE_URL}/reviews`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to submit review");
  return data as { success: boolean; data: Review };
};
