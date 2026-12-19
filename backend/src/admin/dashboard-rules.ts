export const ORDER_STATUS_SEQUENCE = ["pending", "confirmed", "preparing", "shipped", "delivered", "cancelled"] as const;
export type DashboardOrderStatus = (typeof ORDER_STATUS_SEQUENCE)[number];
export const DASHBOARD_TREND_DAYS = 14;

function toIsoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function getTrendStartDate(now: Date, days: number = DASHBOARD_TREND_DAYS): Date {
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  start.setUTCDate(start.getUTCDate() - (days - 1));
  return start;
}

export function buildSalesTrend(
  rows: Array<{ day: string; revenueToman: number; orderCount: number }>,
  now: Date,
  days: number = DASHBOARD_TREND_DAYS,
): Array<{ date: string; revenueToman: number; orderCount: number }> {
  const byDay = new Map(rows.map((row) => [row.day, row]));
  const start = getTrendStartDate(now, days);
  const points: Array<{ date: string; revenueToman: number; orderCount: number }> = [];
  for (let index = 0; index < days; index += 1) {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + index);
    const key = toIsoDay(date);
    const row = byDay.get(key);
    points.push({ date: key, revenueToman: row?.revenueToman ?? 0, orderCount: row?.orderCount ?? 0 });
  }
  return points;
}

export function buildOrderStatusSummary(
  rows: Array<{ status: string; count: number }>,
): Array<{ status: DashboardOrderStatus; count: number }> {
  const counts = new Map(rows.map((row) => [row.status, row.count]));
  return ORDER_STATUS_SEQUENCE.map((status) => ({ status, count: counts.get(status) ?? 0 }));
}