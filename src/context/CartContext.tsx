"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { CartItem } from "@/lib/types";

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (productId: number, size: string, quantity: number) => void;
  removeItem: (productId: number, size: string) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "thinhshop_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/cart")
      .then((r) => (r.ok ? r.json() : { authenticated: false, items: [] }))
      .then((data: { authenticated: boolean; items: CartItem[] }) => {
        if (!active) return;
        if (data.authenticated) {
          setIsAuthenticated(true);
          setItems(Array.isArray(data.items) ? data.items : []);
        } else {
          setIsAuthenticated(false);
          try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
              const parsed = JSON.parse(raw) as CartItem[];
              if (Array.isArray(parsed)) setItems(parsed);
            } else {
              setItems([]);
            }
          } catch {
            setItems([]);
          }
        }
        setHydrated(true);
      })
      .catch(() => {
        if (active) setHydrated(true);
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    if (!hydrated) return;
    if (isAuthenticated) {
      fetch("/api/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      }).catch(() => {});
    } else {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      } catch {
        // ignore storage quota errors
      }
    }
  }, [items, hydrated, isAuthenticated]);

  const addItem = (item: Omit<CartItem, "quantity">, quantity = 1) => {
    if (!isAuthenticated) {
      window.location.href = "/login";
      return;
    }
    const safeQty = Math.max(1, Math.floor(quantity));
    setItems((prev) => {
      const idx = prev.findIndex(
        (x) => x.productId === item.productId && x.size === item.size
      );
      if (idx >= 0) {
        const copy = [...prev];
        const limit = item.maxStock ?? copy[idx].maxStock;
        const nextQty = copy[idx].quantity + safeQty;
        copy[idx] = {
          ...copy[idx],
          maxStock: limit,
          quantity: limit && limit > 0 ? Math.min(nextQty, limit) : nextQty,
        };
        return copy;
      }
      const initialQty =
        item.maxStock && item.maxStock > 0
          ? Math.min(safeQty, item.maxStock)
          : safeQty;
      return [...prev, { ...item, quantity: initialQty }];
    });
    setIsOpen(true);
  };

  const updateQuantity = (productId: number, size: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId, size);
      return;
    }
    setItems((prev) =>
      prev.map((x) => {
        if (x.productId !== productId || x.size !== size) return x;
        const clamped =
          x.maxStock && x.maxStock > 0
            ? Math.min(quantity, x.maxStock)
            : quantity;
        return { ...x, quantity: clamped };
      })
    );
  };

  const removeItem = (productId: number, size: string) => {
    setItems((prev) =>
      prev.filter((x) => !(x.productId === productId && x.size === size))
    );
  };

  const clearCart = () => setItems([]);

  const totalItems = items.reduce((sum, x) => sum + x.quantity, 0);
  const subtotal = items.reduce((sum, x) => sum + x.price * x.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        totalItems,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
