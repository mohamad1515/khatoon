const assert = require("node:assert/strict");
const { test } = require("node:test");
const {
  createHttpLogRecord,
  createServerErrorLogRecord,
  formatLogRecord,
  normalizeRequestId,
  sanitizeLogPath,
} = require("../../dist/logging/logging-rules.js");

test("request ids are accepted only when short and safe", () => {
  assert.equal(normalizeRequestId("abc-123_X.y"), "abc-123_X.y");
  assert.equal(normalizeRequestId("  req-1  "), "req-1");
  assert.equal(normalizeRequestId("bad id with spaces"), null);
  assert.equal(normalizeRequestId("x".repeat(101)), null);
  assert.equal(normalizeRequestId(["array"]), null);
  assert.equal(normalizeRequestId(undefined), null);
});

test("log paths drop query strings and fragments", () => {
  assert.equal(sanitizeLogPath("/api/v1/products?search=spice&page=2"), "/api/v1/products");
  assert.equal(sanitizeLogPath("/reset-password?token=secret#top"), "/reset-password");
  assert.equal(sanitizeLogPath("relative/path"), "/");
});

test("log paths are capped to a safe length", () => {
  const longPath = `/api/v1/${"a".repeat(300)}`;
  assert.equal(sanitizeLogPath(longPath).length, 200);
});

test("http log records expose only safe request metadata", () => {
  const record = createHttpLogRecord({
    requestId: "req-1",
    method: "get",
    url: "/api/v1/products?token=secret",
    status: 200,
    durationMs: 12.6,
    now: new Date("2026-12-20T10:00:00.000Z"),
  });
  assert.deepEqual(record, {
    level: "info",
    type: "http_request",
    timestamp: "2026-12-20T10:00:00.000Z",
    requestId: "req-1",
    method: "GET",
    path: "/api/v1/products",
    status: 200,
    durationMs: 13,
  });
});

test("server error records keep only the error name", () => {
  const record = createServerErrorLogRecord({
    requestId: "req-2",
    method: "post",
    url: "/api/v1/orders?coupon=SECRET",
    status: 500,
    errorName: "TypeError",
    now: new Date("2026-12-20T10:00:00.000Z"),
  });
  assert.deepEqual(record, {
    level: "error",
    type: "server_error",
    timestamp: "2026-12-20T10:00:00.000Z",
    requestId: "req-2",
    method: "POST",
    path: "/api/v1/orders",
    status: 500,
    errorName: "TypeError",
  });
  assert.equal("message" in record, false);
  assert.equal("stack" in record, false);
});

test("log records serialize to single-line JSON", () => {
  const line = formatLogRecord(createHttpLogRecord({
    requestId: "r",
    method: "GET",
    url: "/api/v1/health",
    status: 200,
    durationMs: 1,
    now: new Date("2026-12-20T10:00:00.000Z"),
  }));
  assert.equal(line.includes("\n"), false);
  assert.equal(JSON.parse(line).type, "http_request");
});
