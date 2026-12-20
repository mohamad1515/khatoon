import { Module } from "@nestjs/common";
import { AuditModule } from "../audit/audit.module";
import { PermissionGuard } from "../auth/permission.guard";
import { AdminBannersController, PublicBannersController } from "./content.controller";
import { ContentService } from "./content.service";

@Module({
  imports: [AuditModule],
  controllers: [PublicBannersController, AdminBannersController],
  providers: [ContentService, PermissionGuard],
})
export class ContentModule {}
