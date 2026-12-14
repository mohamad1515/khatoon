import { CanActivate, ExecutionContext, HttpException, HttpStatus, Injectable } from "@nestjs/common";
import type { Request } from "express";

@Injectable()
export class AuthRateLimitGuard implements CanActivate {
  private readonly attempts = new Map<string, number[]>();
  private readonly windowMs = 60_000;
  private readonly maxAttempts = 10;

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const ip = request.ip ?? "unknown";
    const now = Date.now();
    const recent = (this.attempts.get(ip) ?? []).filter((timestamp) => now - timestamp < this.windowMs);
    if (recent.length >= this.maxAttempts) {
      throw new HttpException("تعداد تلاش‌های ورود یا بازیابی رمز بیش از حد است", HttpStatus.TOO_MANY_REQUESTS);
    }
    recent.push(now);
    this.attempts.set(ip, recent);
    return true;
  }
}
