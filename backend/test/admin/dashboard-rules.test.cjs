const assert = require("node:assert/strict");
const { test } = require("node:test");
const {
  DASHBOARD_TREND_DAYS,
  ORDER_STATUS_SEQUENCE,
  buildOrderStatusSummary,
  buildSalesTrend,
  getTrendStartDate,
} = require("../../dist/admin/dashboard-rules.js");

test("trend start date is the first UTC day of the dashboard window", () => {
  const now = new Date("2026-12-19T23:30:00+03:30");
  assert.equal(getTrendStartDate(now, 14).toISOString(), "2026-12-06T00:00:00.000Z");
});

test("sales trend fills missing days with zero and keeps chronological order", () => {
  const now = new Date("2026-03-02T10:00:00Z");
  const trend = buildSalesTrend(
    [
      { day: "2026-03-02", revenueToman: 500000, orderCount: 2 },
      { day: "2026-02-28", revenueToman: 120000, orderCount: 1 },
      { day: "2026-02-01", revenueToman: 999, orderCount: 5 },
    ],
    now,
    3,
  );
  assert.deepEqual(trend, [
    { date: "2026-02-28", revenueToman: 120000, orderCount: 1 },
    { date: "2026-03-01", revenueToman: 0, orderCount: 0 },
    { date: "2026-03-02", revenueToman: 500000, orderCount: 2 },
  ]);
});

test("sales trend defaults to the fourteen-day window", () => {
  const trend = buildSalesTrend([], new Date("2026-12-19T08:00:00Z"));
  assert.equal(trend.length, DASHBOARD_TREND_DAYS);
  assert.equal(trend[0].date, "2026-12-06");
  assert.equal(trend.at(-1).date, "2026-12-19");
  assert.deepEqual(trend[5], { date: "2026-12-11", revenueToman: 0, orderCount: 0 });
});

test("order status summary keeps the canonical sequence and zero-fills missing statuses", () => {
  const summary = buildOrderStatusSummary([
    { status: "delivered", count: 3 },
    { status: "pending", count: 7 },
    { status: "unknown-status", count: 1 },
  ]);
  assert.deepEqual(summary.map((item) => item.status), [...ORDER_STATUS_SEQUENCE]);
  assert.deepEqual(summary, [
    { status: "pending", count: 7 },
    { status: "confirmed", count: 0 },
    { status: "preparing", count: 0 },
    { status: "shipped", count: 0 },
    { status: "delivered", count: 3 },
    { status: "cancelled", count: 0 },
  ]);
});