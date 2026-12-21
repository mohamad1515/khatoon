import { Controller, Get, Inject, Res } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { sql } from "drizzle-orm";
import type { Response } from "express";
import { healthReadinessSchema, healthResponseSchema } from "@khatoon/shared";
import { DATABASE } from "./db/database.module";
import type { AppDatabase } from "./db/database";
import { HEALTH_CHECK_TIMEOUT_MS, computeLiveness, computeReadiness, readinessHttpStatus } from "./health/health-rules";

async function withTimeout<T>(value: PromiseLike<T>, timeoutMs: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("health check timeout")), timeoutMs);
  });
  try {
    return await Promise.race([Promise.resolve(value), timeout]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

@ApiTags("health")
@Controller("health")
export class HealthController {
  constructor(@Inject(DATABASE) private readonly db: AppDatabase) {}

  @Get()
  @ApiOperation({ summary: "Health check" })
  health() {
    return healthResponseSchema.parse({ status: "ok", timestamp: new Date().toISOString() });
  }

  @Get("live")
  @ApiOperation({ summary: "Liveness probe" })
  live() {
    return computeLiveness(new Date());
  }

  @Get("ready")
  @ApiOperation({ summary: "Readiness probe (checks database connectivity)" })
  async ready(@Res({ passthrough: true }) response: Response) {
    let databaseOk = false;
    try {
      await withTimeout(this.db.execute(sql`select 1`), HEALTH_CHECK_TIMEOUT_MS);
      databaseOk = true;
    } catch {
      databaseOk = false;
    }
    const readiness = computeReadiness(databaseOk);
    response.status(readinessHttpStatus(databaseOk));
    return healthReadinessSchema.parse({
      status: readiness.status,
      database: readiness.database,
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.round(process.uptime()),
    });
  }
}

