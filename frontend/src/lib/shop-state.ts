"use client";

import { useEffect, useSyncExternalStore } from "react";
import { z } from "zod";
import { apiGet, apiRequest } from "@/lib/api";

type StoreState = { cart: Record<string, number>; favorites: string[] };

const emptyState: StoreState = { cart: {}, favorites: [] };
let state = emptyState;
const listeners = new Set<() => void>();
let loaded = false;

const cartItemSchema = z.object({ productSlug: z.string(), quantity: z.number() });
const wishlistItemSchema = z.object({ productSlug: z.string() });

function emit() {
  for (const listener of listeners) listener();
}

async function syncAuthenticatedState() {
  try {
    await apiGet("/auth/me", z.object({ id: z.string() }));
    const [cartItems, wishlistItems] = await Promise.all([
      apiGet("/cart", z.array(cartItemSchema)),
      apiGet("/me/wishlist", z.array(wishlistItemSchema)),
    ]);
    state = {
      cart: Object.fromEntries(cartItems.map((item) => [item.productSlug, item.quantity])),
      favorites: wishlistItems.map((item) => item.productSlug),
    };
    persist();
  } catch {
    // Guest sessions keep using localStorage.
  }
  emit();
}

function persist() {
  if (typeof window === "undefined") return;
  localStorage.setItem("khatoon-cart", JSON.stringify(state.cart));
  localStorage.setItem("khatoon-favorites", JSON.stringify(state.favorites));
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    state = {
      cart: JSON.parse(localStorage.getItem("khatoon-cart") ?? "{}"),
      favorites: JSON.parse(localStorage.getItem("khatoon-favorites") ?? "[]"),
    };
  } catch {
    state = emptyState;
  }
  emit();
  void syncAuthenticatedState();
}

export async function refreshShopState() {
  loaded = true;
  await syncAuthenticatedState();
}

export async function resetShopState() {
  loaded = true;
  state = emptyState;
  persist();
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return state;
}

function getServerSnapshot() {
  return emptyState;
}

function update(next: StoreState) {
  state = next;
  persist();
  emit();
}

export function useShopState() {
  const current = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  useEffect(() => {
    load();
  }, []);

  return {
    cart: current.cart,
    favorites: current.favorites,
    clearCart: () => update({ ...state, cart: {} }),
    add: async (id: string): Promise<boolean> => {
      const nextQuantity = (state.cart[id] ?? 0) + 1;
      update({ ...state, cart: { ...state.cart, [id]: nextQuantity } });
      try {
        await apiRequest("/cart/items", "POST", z.array(cartItemSchema), {
          productSlug: id,
          quantity: nextQuantity,
        });
        return true;
      } catch {
        // Local state remains available for guest users.
        return false;
      }
    },
    changeQuantity: async (id: string, delta: number): Promise<boolean> => {
      const nextQuantity = Math.min(99, Math.max(0, (state.cart[id] ?? 0) + delta));
      const nextCart = { ...state.cart };
      if (nextQuantity === 0) delete nextCart[id];
      else nextCart[id] = nextQuantity;
      update({ ...state, cart: nextCart });
      try {
        if (nextQuantity === 0) {
          await apiRequest(`/cart/items/${encodeURIComponent(id)}`, "DELETE", z.array(cartItemSchema));
        } else {
          await apiRequest("/cart/items", "POST", z.array(cartItemSchema), {
            productSlug: id,
            quantity: nextQuantity,
          });
        }
        return true;
      } catch {
        // Local state remains available for guest users.
        return false;
      }
    },
    removeFromCart: async (id: string): Promise<boolean> => {
      const nextCart = { ...state.cart };
      delete nextCart[id];
      update({ ...state, cart: nextCart });
      try {
        await apiRequest(`/cart/items/${encodeURIComponent(id)}`, "DELETE", z.array(cartItemSchema));
        return true;
      } catch {
        return false;
      }
    },
    removeFavorite: async (id: string): Promise<boolean> => {
      if (state.favorites.includes(id)) {
        update({ ...state, favorites: state.favorites.filter((item) => item !== id) });
      }
      try {
        await apiRequest(`/me/wishlist/${encodeURIComponent(id)}`, "DELETE", z.array(wishlistItemSchema));
        return true;
      } catch {
        return false;
      }
    },
    toggleFavorite: async (id: string): Promise<boolean> => {
      const removing = state.favorites.includes(id);
      const nextFavorites = removing
        ? state.favorites.filter((item) => item !== id)
        : [...state.favorites, id];
      update({ ...state, favorites: nextFavorites });
      try {
        await apiRequest(
          `/me/wishlist/${encodeURIComponent(id)}`,
          removing ? "DELETE" : "POST",
          z.array(wishlistItemSchema),
        );
        return true;
      } catch {
        // Local state remains available for guest users.
        return false;
      }
    },
  };
}
