export const formatNumber = (value: number) => value.toLocaleString("fa-IR");
export const toman = (price: number) => `${formatNumber(price)} تومان`;

export const orderStatusLabels: Record<string, string> = {
  pending: "در انتظار تأیید",
  confirmed: "تأیید شده",
  preparing: "در حال آماده‌سازی",
  shipped: "ارسال شده",
  delivered: "تحویل شده",
  cancelled: "لغو شده",
};

export const paymentStatusLabels: Record<string, string> = {
  unpaid: "پرداخت‌نشده",
  paid: "پرداخت‌شده",
  refunded: "بازپرداخت‌شده",
  failed: "ناموفق",
};

export type StatusTone = "success" | "error" | "gold" | "neutral";
export function orderStatusTone(status: string): StatusTone {
  if (status === "delivered") return "success";
  if (status === "cancelled") return "error";
  if (status === "pending") return "gold";
  return "neutral";
}
