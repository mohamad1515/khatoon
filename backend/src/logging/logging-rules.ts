export type HttpLogRecord = {
  level: "info";
  type: "http_request";
  timestamp: string;
  requestId: string;
  method: string;
  path: string;
  status: number;
  durationMs: number;
};

export type ServerErrorLogRecord = {
  level: "error";
  type: "server_error";
  timestamp: string;
  requestId: string;
  method: string;
  path: string;
  status: number;
  errorName: string;
};

export type LogRecord = HttpLogRecord | ServerErrorLogRecord;

const REQUEST_ID_PATTERN = /^[A-Za-z0-9._-]{1,100}$/;
const MAX_PATH_LENGTH = 200;

export function normalizeRequestId(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!REQUEST_ID_PATTERN.test(trimmed)) return null;
  return trimmed;
}

export function sanitizeLogPath(rawUrl: string): string {
  const withoutQuery = rawUrl.split("?")[0].split("#")[0];
  if (!withoutQuery.startsWith("/")) return "/";
  return withoutQuery.length > MAX_PATH_LENGTH ? withoutQuery.slice(0, MAX_PATH_LENGTH) : withoutQuery;
}

export function createHttpLogRecord(input: {
  requestId: string;
  method: string;
  url: string;
  status: number;
  durationMs: number;
  now: Date;
}): HttpLogRecord {
  return {
    level: "info",
    type: "http_request",
    timestamp: input.now.toISOString(),
    requestId: input.requestId,
    method: input.method.toUpperCase().slice(0, 10),
    path: sanitizeLogPath(input.url),
    status: input.status,
    durationMs: Math.max(0, Math.round(input.durationMs)),
  };
}

export function createServerErrorLogRecord(input: {
  requestId: string;
  method: string;
  url: string;
  status: number;
  errorName: string;
  now: Date;
}): ServerErrorLogRecord {
  return {
    level: "error",
    type: "server_error",
    timestamp: input.now.toISOString(),
    requestId: input.requestId,
    method: input.method.toUpperCase().slice(0, 10),
    path: sanitizeLogPath(input.url),
    status: input.status,
    errorName: input.errorName.slice(0, 80),
  };
}

export function formatLogRecord(record: LogRecord): string {
  return JSON.stringify(record);
}
