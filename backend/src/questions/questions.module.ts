import { Module } from "@nestjs/common";
import { PermissionGuard } from "../auth/permission.guard";
import { QuestionsController } from "./questions.controller";
import { QuestionsService } from "./questions.service";

@Module({
  controllers: [QuestionsController],
  providers: [QuestionsService, PermissionGuard],
})
export class QuestionsModule {}
