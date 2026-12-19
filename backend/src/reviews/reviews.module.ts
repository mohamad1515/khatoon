import { Module } from "@nestjs/common";
import { PermissionGuard } from "../auth/permission.guard";
import { ReviewsController } from "./reviews.controller";
import { ReviewsService } from "./reviews.service";

@Module({
  controllers: [ReviewsController],
  providers: [ReviewsService, PermissionGuard],
})
export class ReviewsModule {}
