const assert = require("node:assert/strict");
const { test } = require("node:test");
const { canTransitionOrderStatus, getOrderStatusUpdateError } = require("../../dist/orders/order-status.js");

test("allows forward order progression and cancellation before shipment", () => {
  assert.equal(canTransitionOrderStatus("pending", "confirmed"), true);
  assert.equal(canTransitionOrderStatus("confirmed", "preparing"), true);
  assert.equal(canTransitionOrderStatus("preparing", "shipped"), true);
  assert.equal(canTransitionOrderStatus("shipped", "delivered"), true);
  assert.equal(canTransitionOrderStatus("pending", "cancelled"), true);
  assert.equal(canTransitionOrderStatus("preparing", "cancelled"), true);
});

test("rejects regressions, reopening, terminal changes, and unknown states", () => {
  assert.equal(canTransitionOrderStatus("preparing", "confirmed"), false);
  assert.equal(canTransitionOrderStatus("cancelled", "pending"), false);
  assert.equal(canTransitionOrderStatus("delivered", "cancelled"), false);
  assert.equal(canTransitionOrderStatus("unknown", "pending"), false);
});

test("allows same-state updates for shipment metadata", () => {
  assert.equal(canTransitionOrderStatus("shipped", "shipped"), true);
});

test("requires payment before shipping or delivery", () => {
  assert.equal(getOrderStatusUpdateError("preparing", "shipped", "unpaid", "unpaid"), "payment-required");
  assert.equal(getOrderStatusUpdateError("preparing", "shipped", "unpaid", "paid"), null);
});

test("requires a refund before cancelling a paid order", () => {
  assert.equal(getOrderStatusUpdateError("preparing", "cancelled", "paid", "paid"), "refund-required");
  assert.equal(getOrderStatusUpdateError("preparing", "cancelled", "paid", "refunded"), null);
});

test("does not allow marking an unpaid order paid while cancelling it", () => {
  assert.equal(getOrderStatusUpdateError("pending", "cancelled", "unpaid", "paid"), "invalid-transition");
});
