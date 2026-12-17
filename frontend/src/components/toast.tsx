"use client";

import { useSyncExternalStore } from "react";
import { Icon } from "@/components/icons";

type Toast = { id: number; message: string; tone: "success" | "error" };

let toasts: Toast[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

export function dismissToast(id: number) {
  toasts = toasts.filter((item) => item.id !== id);
  emit();
}

export function showToast(message: string, tone: Toast["tone"] = "success") {
  const id = nextId++;
  toasts = [...toasts.slice(-2), { id, message, tone }];
  emit();
  setTimeout(() => dismissToast(id), 4200);
}

const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
const getSnapshot = () => toasts;
const empty: Toast[] = [];

export function ToastViewport() {
  const items = useSyncExternalStore(subscribe, getSnapshot, () => empty);
  return (
    <div className="toast-viewport" role="status" aria-live="polite">
      {items.map((item) => (
        <div key={item.id} className={`toast ${item.tone === "error" ? "toast--error" : ""}`}>
          <span>{item.message}</span>
          <button type="button" aria-label="بستن پیام" onClick={() => dismissToast(item.id)}><Icon name="close" size={16} /></button>
        </div>
      ))}
    </div>
  );
}
