"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { MenuItem } from "@/lib/api/menu";

export interface CartLine {
  menuItemId: string;
  name: string;
  price: number;
  tokenPrice: number;
  quantity: number;
}

interface CartState {
  restaurantId: string | null;
  restaurantName: string | null;
  lines: CartLine[];
}

interface CartContextProps {
  restaurantId: string | null;
  restaurantName: string | null;
  lines: CartLine[];
  totalItems: number;
  totalPrice: number;
  totalToken: number;
  serviceFee: number;
  grandTotalToPayNow: number;
  balanceAtRestaurant: number;
  addItem: (restaurantId: string, restaurantName: string, item: MenuItem, quantity?: number) => void;
  updateQuantity: (menuItemId: string, quantity: number) => void;
  removeItem: (menuItemId: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = "quickbite_cart";
const SERVICE_FEE_RATE = 0.05;
const round2 = (n: number) => Math.round(n * 100) / 100;

const CartContext = createContext<CartContextProps | undefined>(undefined);

function readStoredCart(): CartState {
  if (typeof window === "undefined") return { restaurantId: null, restaurantName: null, lines: [] };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { restaurantId: null, restaurantName: null, lines: [] };
    return JSON.parse(raw) as CartState;
  } catch {
    return { restaurantId: null, restaurantName: null, lines: [] };
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CartState>({ restaurantId: null, restaurantName: null, lines: [] });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Defer via a promise callback rather than setting state synchronously
    // in the effect body: the initial state already matches the SSR/first
    // client render, and this hydrates from localStorage right after mount.
    Promise.resolve().then(() => {
      setState(readStoredCart());
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, hydrated]);

  const addItem = (restaurantId: string, restaurantName: string, item: MenuItem, quantity = 1) => {
    setState((prev) => {
      // QuickDine carts hold items from a single restaurant at a time.
      const base: CartState =
        prev.restaurantId && prev.restaurantId !== restaurantId
          ? { restaurantId, restaurantName, lines: [] }
          : { ...prev, restaurantId, restaurantName };

      const existing = base.lines.find((l) => l.menuItemId === item.id);
      const lines = existing
        ? base.lines.map((l) =>
            l.menuItemId === item.id ? { ...l, quantity: l.quantity + quantity } : l
          )
        : [
            ...base.lines,
            {
              menuItemId: item.id,
              name: item.name,
              price: item.price,
              tokenPrice: item.tokenPrice,
              quantity,
            },
          ];

      return { ...base, lines };
    });
  };

  const updateQuantity = (menuItemId: string, quantity: number) => {
    setState((prev) => ({
      ...prev,
      lines:
        quantity <= 0
          ? prev.lines.filter((l) => l.menuItemId !== menuItemId)
          : prev.lines.map((l) => (l.menuItemId === menuItemId ? { ...l, quantity } : l)),
    }));
  };

  const removeItem = (menuItemId: string) => {
    setState((prev) => ({ ...prev, lines: prev.lines.filter((l) => l.menuItemId !== menuItemId) }));
  };

  const clearCart = () => setState({ restaurantId: null, restaurantName: null, lines: [] });

  const totalItems = state.lines.reduce((sum, l) => sum + l.quantity, 0);
  const totalPrice = state.lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
  // Bill formulas mirror the Flutter app's cart_state.dart exactly (see AGENTS spec §9.1):
  // the customer pays totalToken + serviceFee up front via eSewa; the rest is paid in person.
  const totalToken = state.lines.reduce((sum, l) => sum + l.tokenPrice * l.quantity, 0);
  const serviceFee = round2(totalPrice * SERVICE_FEE_RATE);
  const grandTotalToPayNow = round2(totalToken + serviceFee);
  const balanceAtRestaurant = round2(totalPrice - totalToken);

  return (
    <CartContext.Provider
      value={{
        restaurantId: state.restaurantId,
        restaurantName: state.restaurantName,
        lines: state.lines,
        totalItems,
        totalPrice,
        totalToken,
        serviceFee,
        grandTotalToPayNow,
        balanceAtRestaurant,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
