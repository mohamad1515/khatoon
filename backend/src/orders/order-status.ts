export type OrderStatus = "pending" | "confirmed" | "preparing" | "shipped" | "delivered" | "cancelled";

const allowedTransitions: Record<OrderStatus, readonly OrderStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["preparing", "cancelled"],
  preparing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

function isOrderStatus(status: string): status is OrderStatus {
  return Object.prototype.hasOwnProperty.call(allowedTransitions, status);
}

export function canTransitionOrderStatus(current: string, next: string): boolean {
  if (!isOrderStatus(current) || !isOrderStatus(next)) return false;
  return current === next || allowedTransitions[current].includes(next);
}

export function getOrderStatusUpdateError(
  currentStatus: string,
  nextStatus: string,
  currentPaymentStatus: string,
  nextPaymentStatus: string,
): "invalid-transition" | "payment-required" | "refund-required" | null {
  if (!canTransitionOrderStatus(currentStatus, nextStatus)) return "invalid-transition";
  if (nextStatus === "cancelled" && currentPaymentStatus !== "paid" && nextPaymentStatus === "paid") {
    return "invalid-transition";
  }
  if ((nextStatus === "shipped" || nextStatus === "delivered") && nextPaymentStatus !== "paid") {
    return "payment-required";
  }
  if (nextStatus === "cancelled" && currentPaymentStatus === "paid" && nextPaymentStatus !== "refunded") {
    return "refund-required";
  }
  return null;
}
