import { Module } from "@nestjs/common";
import { CatalogController } from "./catalog.controller";
import { CatalogService } from "./catalog.service";
import { PermissionGuard } from "../auth/permission.guard";

@Module({
  controllers: [CatalogController],
  providers: [CatalogService, PermissionGuard],
})
export class CatalogModule {}
