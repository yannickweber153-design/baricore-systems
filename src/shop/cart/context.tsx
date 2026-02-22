"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from "react";
import { useI18n } from "@/i18n/context";
import { resolveProductByHandle } from "@/shop/data/getProducts";
import type { Cart, CartItem, Product, StoredCartItem } from "../types";

// ── Constants ──────────────────────────────────────────────────
const STORAGE_KEY = "baricore_cart";

// ── Reducer ────────────────────────────────────────────────────
type CartAction =
  | { type: "ADD"; handle: string; quantity: number }
  | { type: "REMOVE"; handle: string }
  | { type: "SET_QUANTITY"; handle: string; quantity: number }
  | { type: "CLEAR" }
  | { type: "HYDRATE"; items: StoredCartItem[] };

function cartReducer(
  items: StoredCartItem[],
  action: CartAction
): StoredCartItem[] {
  switch (action.type) {
    case "ADD": {
      const existing = items.find((i) => i.handle === action.handle);
      if (existing) {
        return items.map((i) =>
          i.handle === action.handle
            ? { ...i, quantity: i.quantity + action.quantity }
            : i
        );
      }
      return [...items, { handle: action.handle, quantity: action.quantity }];
    }
    case "REMOVE":
      return items.filter((i) => i.handle !== action.handle);
    case "SET_QUANTITY":
      if (action.quantity <= 0)
        return items.filter((i) => i.handle !== action.handle);
      return items.map((i) =>
        i.handle === action.handle ? { ...i, quantity: action.quantity } : i
      );
    case "CLEAR":
      return [];
    case "HYDRATE":
      return action.items;
    default:
      return items;
  }
}

// ── Subtotal ───────────────────────────────────────────────────
function computeCart(cartItems: CartItem[]): Cart {
  const totalQuantity = cartItems.reduce((s, i) => s + i.quantity, 0);
  const subtotalAmount = cartItems.reduce(
    (s, i) => s + parseFloat(i.product.price.amount) * i.quantity,
    0
  );
  const currencyCode = cartItems[0]?.product.price.currencyCode ?? "EUR";
  return {
    items: cartItems,
    totalQuantity,
    subtotal: { amount: subtotalAmount.toFixed(2), currencyCode },
  };
}

// ── Context ────────────────────────────────────────────────────
interface CartContextValue {
  cart: Cart;
  /** true after localStorage has been read on the client */
  isHydrated: boolean;
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (handle: string) => void;
  setQuantity: (handle: string, quantity: number) => void;
  clearCart: () => void;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

// ── Provider ───────────────────────────────────────────────────
export function CartProvider({ children }: { children: React.ReactNode }) {
  const { locale } = useI18n();
  const [storedItems, dispatch] = useReducer(cartReducer, []);
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [isHydrated, setHydrated] = useState(false);

  // Read from localStorage once on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredCartItem[];
        if (Array.isArray(parsed)) {
          dispatch({ type: "HYDRATE", items: parsed });
        }
      }
    } catch {
      // corrupt storage — ignore
    }
    setHydrated(true);
  }, []);

  // Persist to localStorage whenever storedItems changes (after hydration)
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(storedItems));
    } catch {
      // storage blocked — ignore
    }
  }, [storedItems, isHydrated]);

  // Resolve full Product objects from handles using the current locale.
  // useMemo re-runs on storedItems OR locale change → instant i18n switching.
  const cartItems: CartItem[] = useMemo(() => {
    return storedItems
      .map(({ handle, quantity }) => {
        const product = resolveProductByHandle(handle, locale);
        if (!product) return null;
        return { product, quantity };
      })
      .filter((item): item is CartItem => item !== null);
  }, [storedItems, locale]);

  const cart = useMemo(() => computeCart(cartItems), [cartItems]);

  // ── Actions ───────────────────────────────────────────────────
  const addToCart = useCallback((product: Product, quantity = 1) => {
    dispatch({ type: "ADD", handle: product.handle, quantity });
    setDrawerOpen(true);
  }, []);

  const removeFromCart = useCallback((handle: string) => {
    dispatch({ type: "REMOVE", handle });
  }, []);

  const setQuantity = useCallback((handle: string, quantity: number) => {
    dispatch({ type: "SET_QUANTITY", handle, quantity });
  }, []);

  const clearCart = useCallback(() => dispatch({ type: "CLEAR" }), []);
  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const value = useMemo(
    () => ({
      cart,
      isHydrated,
      addToCart,
      removeFromCart,
      setQuantity,
      clearCart,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
    }),
    [
      cart,
      isHydrated,
      addToCart,
      removeFromCart,
      setQuantity,
      clearCart,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// ── Hook ───────────────────────────────────────────────────────
export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within <CartProvider>");
  return ctx;
}
