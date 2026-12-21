const assert = require("node:assert/strict");
const { test } = require("node:test");
const {
  HEALTH_CHECK_TIMEOUT_MS,
  computeLiveness,
  computeReadiness,
  readinessHttpStatus,
} = require("../../dist/health/health-rules.js");

test("readiness reports ok only when the database check succeeds", () => {
  assert.deepEqual(computeReadiness(true), { status: "ok", database: "up" });
  assert.deepEqual(computeReadiness(false), { status: "error", database: "down" });
});

test("readiness maps to 200 when healthy and 503 when the database is down", () => {
  assert.equal(readinessHttpStatus(true), 200);
  assert.equal(readinessHttpStatus(false), 503);
});

test("liveness returns an ISO timestamp without touching dependencies", () => {
  assert.deepEqual(computeLiveness(new Date("2026-12-21T08:30:00.000Z")), {
    status: "ok",
    timestamp: "2026-12-21T08:30:00.000Z",
  });
});

test("the database readiness check stays within a bounded timeout", () => {
  assert.equal(HEALTH_CHECK_TIMEOUT_MS, 2000);
  assert.equal(HEALTH_CHECK_TIMEOUT_MS > 0 && HEALTH_CHECK_TIMEOUT_MS <= 5000, true);
});
