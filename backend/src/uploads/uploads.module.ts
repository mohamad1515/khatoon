import { Module } from "@nestjs/common";
import { PermissionGuard } from "../auth/permission.guard";
import { UploadsController } from "./uploads.controller";
import { UploadsService } from "./uploads.service";

@Module({
  controllers: [UploadsController],
  providers: [UploadsService, PermissionGuard],
})
export class UploadsModule {}
