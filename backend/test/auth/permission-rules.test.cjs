const assert = require("node:assert/strict");
const { test } = require("node:test");
const { hasRequiredPermission } = require("../../dist/auth/permission-rules.js");

test("a single required permission must be assigned", () => {
  assert.equal(hasRequiredPermission(["content.read"], ["content.read"]), true);
  assert.equal(hasRequiredPermission(["content.update"], ["content.read"]), false);
});

test("any of the listed permissions satisfies the requirement", () => {
  assert.equal(hasRequiredPermission(["products.update"], ["products.update", "content.update"]), true);
  assert.equal(hasRequiredPermission(["content.update"], ["products.update", "content.update"]), true);
  assert.equal(hasRequiredPermission(["orders.read"], ["products.update", "content.update"]), false);
});

test("an empty requirement list does not restrict access", () => {
  assert.equal(hasRequiredPermission([], []), true);
  assert.equal(hasRequiredPermission(["reports.read"], []), true);
});
