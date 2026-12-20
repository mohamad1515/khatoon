const assert = require("node:assert/strict");
const { test } = require("node:test");
const { DEFAULT_SHIPPING_SETTINGS, resolveShippingCost } = require("../../dist/settings/settings-rules.js");

test("shipping cost falls back to the configured base cost below the free-shipping threshold", () => {
  assert.equal(resolveShippingCost(150000, { shippingCostToman: 45000, freeShippingThresholdToman: 500000 }), 45000);
});

test("shipping is free once the subtotal reaches the free-shipping threshold", () => {
  assert.equal(resolveShippingCost(500000, { shippingCostToman: 45000, freeShippingThresholdToman: 500000 }), 0);
  assert.equal(resolveShippingCost(900000, { shippingCostToman: 45000, freeShippingThresholdToman: 500000 }), 0);
});

test("shipping uses the base cost when no free-shipping threshold is set", () => {
  assert.equal(resolveShippingCost(1_000_000, { shippingCostToman: 30000, freeShippingThresholdToman: null }), 30000);
});

test("negative stored shipping costs are treated as zero", () => {
  assert.equal(resolveShippingCost(100000, { shippingCostToman: -5000, freeShippingThresholdToman: null }), 0);
});

test("default shipping settings charge nothing", () => {
  assert.equal(resolveShippingCost(250000, DEFAULT_SHIPPING_SETTINGS), 0);
});
