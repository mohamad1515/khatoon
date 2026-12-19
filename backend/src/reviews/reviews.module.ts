import { Module } from "@nestjs/common";
import { PermissionGuard } from "../auth/permission.guard";
import { AuditModule } from "../audit/audit.module";
import { ReviewsController } from "./reviews.controller";
import { ReviewsService } from "./reviews.service";

@Module({
  imports: [AuditModule],
  controllers: [ReviewsController],
  providers: [ReviewsService, PermissionGuard],
})
export class ReviewsModule {}
