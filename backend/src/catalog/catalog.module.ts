import { Module } from "@nestjs/common";
import { AuditModule } from "../audit/audit.module";
import { CatalogController } from "./catalog.controller";
import { CatalogService } from "./catalog.service";
import { PermissionGuard } from "../auth/permission.guard";

@Module({
  imports: [AuditModule],
  controllers: [CatalogController],
  providers: [CatalogService, PermissionGuard],
})
export class CatalogModule {}
