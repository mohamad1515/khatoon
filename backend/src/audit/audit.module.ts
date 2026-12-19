import { Module } from "@nestjs/common";
import { PermissionGuard } from "../auth/permission.guard";
import { AuditController } from "./audit.controller";
import { AuditService } from "./audit.service";

@Module({
  controllers: [AuditController],
  providers: [AuditService, PermissionGuard],
  exports: [AuditService],
})
export class AuditModule {}