import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { createHttpLogRecord, formatLogRecord, normalizeRequestId } from "./logging-rules";

export function requestLoggingMiddleware(request: Request, response: Response, next: NextFunction): void {
  const requestId = normalizeRequestId(request.headers["x-request-id"]) ?? randomUUID();
  response.setHeader("x-request-id", requestId);
  const startedAt = Date.now();
  response.on("finish", () => {
    const record = createHttpLogRecord({
      requestId,
      method: request.method,
      url: request.originalUrl ?? request.url,
      status: response.statusCode,
      durationMs: Date.now() - startedAt,
      now: new Date(),
    });
    process.stdout.write(`${formatLogRecord(record)}\n`);
  });
  next();
}
