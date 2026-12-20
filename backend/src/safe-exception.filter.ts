import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from "@nestjs/common";
import type { Request, Response } from "express";
import { createServerErrorLogRecord, formatLogRecord, normalizeRequestId } from "./logging/logging-rules";

@Catch()
export class SafeExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    if (exception instanceof HttpException) {
      const body = exception.getResponse();
      response.status(status).json(typeof body === "string" ? { statusCode: status, message: body } : body);
      return;
    }
    const request = host.switchToHttp().getRequest<Request>();
    const requestId =
      normalizeRequestId(response.getHeader("x-request-id")) ??
      normalizeRequestId(request?.headers?.["x-request-id"]) ??
      "unknown";
    const record = createServerErrorLogRecord({
      requestId,
      method: request?.method ?? "UNKNOWN",
      url: request?.originalUrl ?? request?.url ?? "/",
      status,
      errorName: exception instanceof Error ? exception.name : "UnknownError",
      now: new Date(),
    });
    process.stdout.write(`${formatLogRecord(record)}\n`);
    response.status(status).json({ statusCode: status, message: "خطای داخلی سرور" });
  }
}
