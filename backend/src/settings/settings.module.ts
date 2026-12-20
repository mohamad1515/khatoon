import { Module } from "@nestjs/common";
import { AuditModule } from "../audit/audit.module";
import { PermissionGuard } from "../auth/permission.guard";
import { PublicSettingsController, StoreSettingsController } from "./settings.controller";
import { SettingsService } from "./settings.service";

@Module({
  imports: [AuditModule],
  controllers: [StoreSettingsController, PublicSettingsController],
  providers: [SettingsService, PermissionGuard],
})
export class SettingsModule {}
