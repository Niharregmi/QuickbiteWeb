"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/contexts/AuthContext";
import {
  getReviews,
  getEligibleOrders,
  createReview,
  type Review,
  type ReviewTargetType,
} from "@/lib/api/reviews";
import { Star } from "lucide-react";

export default function ReviewSection({
  targetType,
  targetId,
}: {
  targetType: ReviewTargetType;
  targetId: string;
}) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [average, setAverage] = useState(0);
  const [count, setCount] = useState(0);
  const [eligibleOrders, setEligibleOrders] = useState<string[]>([]);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const load = () => {
    getReviews(targetType, targetId).then((res) => {
      setReviews(res.data);
      setAverage(res.average);
      setCount(res.count);
    });
    if (user && user.role === "user") {
      getEligibleOrders(targetType, targetId)
        .then((res) => setEligibleOrders(res.data))
        .catch(() => setEligibleOrders([]));
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, [targetType, targetId, user]);

  const submit = async () => {
    if (rating === 0 || eligibleOrders.length === 0) return;
    setSubmitting(true);
    setError("");
    try {
      await createReview({ targetType, targetId, orderId: eligibleOrders[0], rating, comment: comment.trim() || undefined });
      setRating(0);
      setComment("");
      load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to submit review");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold" style={{ color: "#2B2118" }}>Reviews</h2>
        {count > 0 && (
          <div className="flex items-center gap-1.5">
            <Star size={16} fill="#FFB800" style={{ color: "#FFB800" }} />
            <span className="font-semibold" style={{ color: "#2B2118" }}>{average.toFixed(1)}</span>
            <span className="text-sm text-muted-foreground">({count})</span>
          </div>
        )}
      </div>

      {eligibleOrders.length > 0 && (
        <div className="rounded-2xl border p-5" style={{ borderColor: "#E7DCCB" }}>
          <p className="text-sm font-semibold mb-3" style={{ color: "#3D3126" }}>Leave a review</p>
          <div className="flex gap-1 mb-3">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onMouseEnter={() => setHoverRating(n)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => setRating(n)}
                aria-label={`Rate ${n} stars`}
              >
                <Star
                  size={24}
                  fill={n <= (hoverRating || rating) ? "#FFB800" : "none"}
                  style={{ color: "#FFB800" }}
                />
              </button>
            ))}
          </div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your experience (optional)"
            rows={2}
            className="w-full rounded-xl border border-input bg-card px-4 py-3 text-sm outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/40"
          />
          {error && <p className="text-destructive text-xs mt-2">{error}</p>}
          <button
            onClick={submit}
            disabled={rating === 0 || submitting}
            className="mt-3 h-10 px-5 rounded-xl text-sm font-semibold disabled:opacity-40"
            style={{ backgroundColor: "#FFB800", color: "#000000" }}
          >
            {submitting ? "Submitting..." : "Submit Review"}
          </button>
        </div>
      )}

      {reviews.length === 0 ? (
        <p className="text-sm text-muted-foreground">No reviews yet.</p>
      ) : (
        <div className="space-y-4">
          {reviews.map((r) => (
            <div key={r.id} className="rounded-2xl border p-4" style={{ borderColor: "#E7DCCB" }}>
              <div className="flex items-center justify-between">
                <p className="font-semibold text-sm" style={{ color: "#2B2118" }}>{r.reviewerName}</p>
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} size={13} fill={n <= r.rating ? "#FFB800" : "none"} style={{ color: "#FFB800" }} />
                  ))}
                </div>
              </div>
              {r.comment && <p className="text-sm mt-2" style={{ color: "#5B5147" }}>{r.comment}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
