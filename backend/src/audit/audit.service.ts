import { Inject, Injectable, Logger } from "@nestjs/common";
import { desc, eq, sql } from "drizzle-orm";
import type { AuditLogsQuery } from "@khatoon/shared";
import { DATABASE } from "../db/database.module";
import type { AppDatabase } from "../db/database";
import { users } from "../users/users.schema";
import { adminAuditLogs } from "./audit-log.schema";
import { resolveAuditLogPagination } from "./audit-log-rules";

export type AuditLogInput = {
  action: string;
  entityType: string;
  entityId?: string | null;
  summary: string;
};

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(@Inject(DATABASE) private readonly db: AppDatabase) {}

  async record(actorId: string, input: AuditLogInput): Promise<void> {
    try {
      const [actor] = await this.db
        .select({ fullName: users.fullName, email: users.email })
        .from(users)
        .where(eq(users.id, actorId))
        .limit(1);
      await this.db.insert(adminAuditLogs).values({
        actorId: actor ? actorId : null,
        actorName: actor?.fullName ?? "کاربر نامشخص",
        actorEmail: actor?.email ?? "unknown",
        action: input.action.slice(0, 80),
        entityType: input.entityType.slice(0, 60),
        entityId: input.entityId ? input.entityId.slice(0, 160) : null,
        summary: input.summary.slice(0, 500),
      });
    } catch {
      this.logger.warn(`ثبت گزارش تغییر برای عملیات ${input.action} ناموفق بود`);
    }
  }

  async list(query: AuditLogsQuery) {
    const { page, limit, offset } = resolveAuditLogPagination(query);
    const [countRow] = await this.db
      .select({ value: sql<number>`count(*)::int` })
      .from(adminAuditLogs);
    const logs = await this.db
      .select()
      .from(adminAuditLogs)
      .orderBy(desc(adminAuditLogs.createdAt), desc(adminAuditLogs.id))
      .limit(limit)
      .offset(offset);
    return { logs, total: countRow?.value ?? 0, page, limit };
  }
}