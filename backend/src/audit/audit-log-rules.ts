export const AUDIT_LOG_DEFAULT_LIMIT = 25;
export const AUDIT_LOG_MAX_LIMIT = 100;

export function resolveAuditLogPagination(input: { page?: number; limit?: number }): {
  page: number;
  limit: number;
  offset: number;
} {
  const page = Number.isInteger(input.page) && (input.page ?? 0) >= 1 ? (input.page as number) : 1;
  const requestedLimit = Number.isInteger(input.limit) && (input.limit ?? 0) >= 1
    ? (input.limit as number)
    : AUDIT_LOG_DEFAULT_LIMIT;
  const limit = Math.min(requestedLimit, AUDIT_LOG_MAX_LIMIT);
  return { page, limit, offset: (page - 1) * limit };
}