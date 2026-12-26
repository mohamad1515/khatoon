"use client";

import { useEffect, useSyncExternalStore } from "react";
import { z } from "zod";
import { apiGet, apiRequest } from "@/lib/api";

type StoreState = { cart: Record<string, number>; favorites: string[] };

const MAX_QUANTITY = 99;
const emptyState: StoreState = { cart: {}, favorites: [] };
let state = emptyState;
const listeners = new Set<() => void>();
let loaded = false;
let revision = 0;
let queue: Promise<unknown> = Promise.resolve();

const cartItemSchema = z.object({ productSlug: z.string(), quantity: z.number() });
const wishlistItemSchema = z.object({ productSlug: z.string() });
const storedCartSchema = z.record(z.string(), z.number().int().positive());
const storedFavoritesSchema = z.array(z.string());

function emit() {
  for (const listener of listeners) listener();
}

function persist() {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("khatoon-cart", JSON.stringify(state.cart));
    localStorage.setItem("khatoon-favorites", JSON.stringify(state.favorites));
  } catch {
  }
}

function readStored<T>(key: string, schema: z.ZodType<T>, fallback: T): T {
  try {
    const parsed = schema.safeParse(JSON.parse(localStorage.getItem(key) ?? "null"));
    return parsed.success ? parsed.data : fallback;
  } catch {
    return fallback;
  }
}

function update(next: StoreState) {
  revision++;
  state = next;
  persist();
  emit();
}

function send(request: () => Promise<unknown>): Promise<boolean> {
  const result = queue.then(request).then(
    () => true,
    () => false,
  );
  queue = result;
  return result;
}

async function syncAuthenticatedState() {
  try {
    await apiGet("/auth/me", z.object({ id: z.string() }));
    for (let attempt = 0; attempt < 3; attempt++) {
      await queue;
      const startedAt = revision;
      const [cartItems, wishlistItems] = await Promise.all([
        apiGet("/cart", z.array(cartItemSchema)),
        apiGet("/me/wishlist", z.array(wishlistItemSchema)),
      ]);
      if (startedAt !== revision) continue; // در این فاصله تغییری رخ داده
      state = {
        cart: Object.fromEntries(cartItems.map((item) => [item.productSlug, item.quantity])),
        favorites: wishlistItems.map((item) => item.productSlug),
      };
      persist();
      emit();
      return;
    }
  } catch {
    // Guest sessions keep using localStorage.
  }
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  state = {
    cart: readStored("khatoon-cart", storedCartSchema, {}),
    favorites: readStored("khatoon-favorites", storedFavoritesSchema, []),
  };
  emit();
  void syncAuthenticatedState();
}

export async function refreshShopState() {
  loaded = true;
  await syncAuthenticatedState();
}

export async function resetShopState() {
  loaded = true;
  update(emptyState);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const getSnapshot = () => state;
const getServerSnapshot = () => emptyState;

function setQuantity(id: string, quantity: number): Promise<boolean> {
  const next = Math.min(MAX_QUANTITY, Math.max(0, quantity));
  const cart = { ...state.cart };
  if (next === 0) delete cart[id];
  else cart[id] = next;
  update({ ...state, cart });
  return send(() =>
    next === 0
      ? apiRequest(`/cart/items/${encodeURIComponent(id)}`, "DELETE", z.array(cartItemSchema))
      : apiRequest("/cart/items", "POST", z.array(cartItemSchema), { productSlug: id, quantity: next }),
  );
}

function setFavorite(id: string, favorite: boolean): Promise<boolean> {
  const others = state.favorites.filter((item) => item !== id);
  update({ ...state, favorites: favorite ? [...others, id] : others });
  return send(() =>
    apiRequest(`/me/wishlist/${encodeURIComponent(id)}`, favorite ? "POST" : "DELETE", z.array(wishlistItemSchema)),
  );
}

const actions = {
  clearCart: () => update({ ...state, cart: {} }),
  add: (id: string) => setQuantity(id, (state.cart[id] ?? 0) + 1),
  changeQuantity: (id: string, delta: number) => setQuantity(id, (state.cart[id] ?? 0) + delta),
  removeFromCart: (id: string) => setQuantity(id, 0),
  removeFavorite: (id: string) => setFavorite(id, false),
  toggleFavorite: (id: string) => setFavorite(id, !state.favorites.includes(id)),
};

export function useShopState() {
  const current = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  useEffect(() => {
    load();
  }, []);

  return { cart: current.cart, favorites: current.favorites, ...actions };
}