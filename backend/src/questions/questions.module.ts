import { Module } from "@nestjs/common";
import { PermissionGuard } from "../auth/permission.guard";
import { AuditModule } from "../audit/audit.module";
import { QuestionsController } from "./questions.controller";
import { QuestionsService } from "./questions.service";

@Module({
  imports: [AuditModule],
  controllers: [QuestionsController],
  providers: [QuestionsService, PermissionGuard],
})
export class QuestionsModule {}
