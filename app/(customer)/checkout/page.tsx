"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/app/components/ui/button";
import PageTransition from "@/app/components/motion/PageTransition";
import { useCart } from "@/lib/contexts/CartContext";
import { createOrder } from "@/lib/api/orders";
import { getMenuRecommendations, type MenuRecommendation } from "@/lib/api/ai";
import type { MenuItem } from "@/lib/api/menu";
import { Minus, Plus, Trash2, Sparkles, ShoppingBag, Info } from "lucide-react";

export default function CheckoutPage() {
  const router = useRouter();
  const {
    restaurantId,
    restaurantName,
    lines,
    updateQuantity,
    removeItem,
    totalPrice,
    totalToken,
    serviceFee,
    grandTotalToPayNow,
    balanceAtRestaurant,
    addItem,
  } = useCart();
  const [isPlacing, setIsPlacing] = useState(false);
  const [error, setError] = useState("");
  const [recommendations, setRecommendations] = useState<MenuRecommendation[]>([]);
  const [eta, setEta] = useState(15);

  useEffect(() => {
    if (!restaurantId || lines.length === 0) return;
    // Failures are swallowed (empty list) so a broken recommendations backend never blocks checkout.
    getMenuRecommendations(
      restaurantId,
      lines.map((l) => l.menuItemId)
    )
      .then((res) => setRecommendations(res.data))
      .catch(() => setRecommendations([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only refetch when the restaurant or item set changes, not on qty tweaks
  }, [restaurantId, lines.map((l) => l.menuItemId).join(",")]);

  const addRecommendation = (rec: MenuRecommendation) => {
    if (!restaurantId || !restaurantName) return;
    const item: MenuItem = {
      id: rec.id,
      restaurant: restaurantId,
      name: rec.name,
      description: rec.description,
      price: rec.price,
      tokenPrice: rec.tokenPrice,
      category: rec.category,
      image: rec.image,
      isAvailable: true,
    };
    addItem(restaurantId, restaurantName, item);
  };

  const handlePlaceOrder = async () => {
    if (!restaurantId) return;
    setError("");
    setIsPlacing(true);
    try {
      const order = await createOrder({
        restaurantId,
        items: lines.map((l) => ({ menuItemId: l.menuItemId, quantity: l.quantity })),
        estimatedArrivalTimeMins: eta,
      });
      // Cart is intentionally NOT cleared here -- it's only cleared once payment is
      // confirmed, so the customer doesn't lose their basket if the restaurant rejects.
      router.push(`/checkout/pending/${order.data.id}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to place order");
    } finally {
      setIsPlacing(false);
    }
  };

  if (lines.length === 0) {
    return (
      <PageTransition>
        <div className="max-w-xl mx-auto">
          <h1 className="text-2xl font-bold text-foreground mb-6">Checkout</h1>
          <div className="bg-card rounded-3xl shadow-[0_4px_16px_rgba(33,26,20,0.05)] p-10 text-center">
            <ShoppingBag size={32} className="mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground">Your basket is empty.</p>
            <Link href="/restaurants" className="text-primary-dark text-sm font-semibold hover:underline mt-2 inline-block">
              Browse restaurants
            </Link>
          </div>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <h1 className="text-2xl font-bold text-foreground mb-6">Checkout</h1>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px] items-start">
        <div className="space-y-6 min-w-0">
          <div className="bg-card rounded-3xl shadow-[0_4px_16px_rgba(33,26,20,0.05)] p-6 space-y-4">
            <h2 className="font-semibold text-foreground">{restaurantName}</h2>

            <div className="space-y-3">
              {lines.map((line) => {
                const lineTotal = (line.price + line.tokenPrice) * line.quantity;
                return (
                  <div
                    key={line.menuItemId}
                    onClick={() => router.push(`/menu/${line.menuItemId}`)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === "Enter" && router.push(`/menu/${line.menuItemId}`)}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-border p-4 cursor-pointer hover:shadow-md hover:border-primary/40 transition-all"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-foreground truncate">{line.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">Rs. {line.price} each</p>
                      <div
                        className="flex items-center gap-2 mt-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => updateQuantity(line.menuItemId, line.quantity - 1)}
                          className="h-7 w-7 rounded-full border border-border flex items-center justify-center hover:bg-muted/60"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="text-sm font-medium w-4 text-center">{line.quantity}</span>
                        <button
                          onClick={() => updateQuantity(line.menuItemId, line.quantity + 1)}
                          className="h-7 w-7 rounded-full border border-border flex items-center justify-center hover:bg-muted/60"
                          aria-label="Increase quantity"
                        >
                          <Plus size={13} />
                        </button>
                        <button
                          onClick={() => removeItem(line.menuItemId)}
                          className="h-7 w-7 rounded-full flex items-center justify-center text-destructive hover:bg-destructive/10"
                          aria-label="Remove item"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    <div className="shrink-0 text-right space-y-0.5">
                      <p className="text-xs text-muted-foreground">Price: Rs. {line.price.toFixed(0)}</p>
                      <p className="text-xs text-muted-foreground">Token: Rs. {line.tokenPrice.toFixed(0)}</p>
                      <p className="text-sm font-bold text-primary-dark">Total: Rs. {lineTotal.toFixed(0)}</p>
                    </div>
                  </div>
                );
              })}

              <div className="flex justify-between items-center pt-3 border-t border-border">
                <span className="text-sm font-semibold text-foreground">Cart Total</span>
                <span className="text-base font-bold text-primary-dark">
                  Rs. {lines.reduce((sum, l) => sum + (l.price + l.tokenPrice) * l.quantity, 0).toFixed(0)}
                </span>
              </div>
            </div>
          </div>

          {recommendations.length > 0 && (
            <div className="bg-card rounded-3xl shadow-[0_4px_16px_rgba(33,26,20,0.05)] p-6 space-y-3">
              <h2 className="font-semibold text-foreground flex items-center gap-1.5">
                <Sparkles size={16} className="text-primary-dark" />
                You might also like
              </h2>
              <div className="space-y-2">
                {recommendations.map((rec) => (
                  <div key={rec.id} className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{rec.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{rec.reason || `Rs. ${rec.price}`}</p>
                    </div>
                    <button
                      onClick={() => addRecommendation(rec)}
                      className="shrink-0 h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-sm hover:brightness-105"
                      aria-label={`Add ${rec.name}`}
                    >
                      <Plus size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:sticky lg:top-24 space-y-4">
          <div className="bg-card rounded-3xl shadow-[0_4px_16px_rgba(33,26,20,0.05)] p-6 space-y-1.5 text-sm">
            <h2 className="font-semibold text-foreground text-base mb-2">Order Summary</h2>
            <div className="flex justify-between text-muted-foreground">
              <span>Item Total</span>
              <span>Rs. {totalPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Service Fee (5%)</span>
              <span>Rs. {serviceFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-foreground text-base pt-1 border-t border-border mt-1">
              <span>Total Amount</span>
              <span>Rs. {totalPrice.toFixed(2)}</span>
            </div>
            <div className="border-t border-border pt-2 mt-2 space-y-1">
              <div className="flex justify-between font-semibold text-primary-dark">
                <span>Pay now (token)</span>
                <span>Rs. {grandTotalToPayNow.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Pay at restaurant</span>
                <span>Rs. {balanceAtRestaurant.toFixed(2)}</span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground pt-2">
              {`Rs. ${totalToken.toFixed(2)} token + Rs. ${serviceFee.toFixed(2)} service fee is paid now via eSewa; the remaining Rs. ${balanceAtRestaurant.toFixed(2)} is paid in person at pickup.`}
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">Estimated Arrival Time</label>
            <select
              value={eta}
              onChange={(e) => setEta(Number(e.target.value))}
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer"
            >
              <option value={15}>15 minutes (I'm nearby)</option>
              <option value={30}>30 minutes</option>
              <option value={45}>45 minutes</option>
              <option value={60}>1 hour</option>
              <option value={90}>1.5 hours</option>
              <option value={120}>2 hours</option>
            </select>
            <p className="text-xs text-muted-foreground">
              If your live location fails, the restaurant will use this time to know when to start cooking.
            </p>
          </div>

          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/30 text-destructive rounded-xl text-sm">
              {error}
            </div>
          )}

          <Button onClick={handlePlaceOrder} disabled={isPlacing} className="w-full">
            {isPlacing ? "Placing order..." : `Pay Rs. ${grandTotalToPayNow.toFixed(0)} Token Price Upfront`}
          </Button>

          {/* eSewa's own published sandbox/UAT credentials (test env only --
              ESEWA_PRODUCT_CODE=EPAYTEST on the backend confirms we're never
              touching real money here), shown so testers aren't stuck on
              eSewa's login screen not knowing what to type in. */}
          <div className="rounded-2xl border p-4 text-xs space-y-1" style={{ borderColor: "#E7DCCB", backgroundColor: "#FFF9E6" }}>
            <p className="flex items-center gap-1.5 font-semibold" style={{ color: "#3D3126" }}>
              <Info size={13} />
              eSewa test (sandbox) login
            </p>
            <p style={{ color: "#5B5147" }}>eSewa ID: <span className="font-mono">9806800001</span> – <span className="font-mono">9806800005</span></p>
            <p style={{ color: "#5B5147" }}>Password: <span className="font-mono">Nepal@123</span></p>
            <p style={{ color: "#5B5147" }}>MPIN: <span className="font-mono">1122</span> · OTP/Token: <span className="font-mono">123456</span></p>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
