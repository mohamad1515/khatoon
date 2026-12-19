import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { auditLogsQuerySchema } from "@khatoon/shared";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { PermissionGuard } from "../auth/permission.guard";
import { RequirePermission } from "../auth/permission.decorator";
import { AuditService } from "./audit.service";

@ApiTags("audit-logs")
@Controller("admin/audit-logs")
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AuditController {
  constructor(private readonly audit: AuditService) {}

  @Get()
  @UseGuards(PermissionGuard)
  @RequirePermission("audit.read")
  @ApiOperation({ summary: "List recorded administrative actions" })
  list(@Query() query: unknown) {
    return this.audit.list(auditLogsQuerySchema.parse(query));
  }
}