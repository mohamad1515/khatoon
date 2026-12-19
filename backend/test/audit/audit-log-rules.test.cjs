const assert = require("node:assert/strict");
const { test } = require("node:test");
const {
  AUDIT_LOG_DEFAULT_LIMIT,
  AUDIT_LOG_MAX_LIMIT,
  resolveAuditLogPagination,
} = require("../../dist/audit/audit-log-rules.js");

test("audit pagination falls back to defaults for invalid input", () => {
  assert.deepEqual(resolveAuditLogPagination({}), { page: 1, limit: AUDIT_LOG_DEFAULT_LIMIT, offset: 0 });
  assert.deepEqual(resolveAuditLogPagination({ page: 0, limit: 0 }), { page: 1, limit: AUDIT_LOG_DEFAULT_LIMIT, offset: 0 });
  assert.deepEqual(resolveAuditLogPagination({ page: 2.5, limit: Number.NaN }), { page: 1, limit: AUDIT_LOG_DEFAULT_LIMIT, offset: 0 });
});

test("audit pagination caps the page size and computes offset", () => {
  assert.deepEqual(resolveAuditLogPagination({ page: 3, limit: 25 }), { page: 3, limit: 25, offset: 50 });
  assert.deepEqual(resolveAuditLogPagination({ page: 2, limit: 500 }), { page: 2, limit: AUDIT_LOG_MAX_LIMIT, offset: AUDIT_LOG_MAX_LIMIT });
});