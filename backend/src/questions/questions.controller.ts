import { BadRequestException, Body, Controller, Get, Param, Patch, Post, Request, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { questionAnswerSchema, questionInputSchema, questionModerationSchema } from "@khatoon/shared";
import type { Request as ExpressRequest } from "express";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { PermissionGuard } from "../auth/permission.guard";
import { RequirePermission } from "../auth/permission.decorator";
import { AuditService } from "../audit/audit.service";
import { QuestionsService } from "./questions.service";

@ApiTags("questions")
@Controller()
export class QuestionsController {
  constructor(
    private readonly questions: QuestionsService,
    private readonly audit: AuditService,
  ) {}

  @Get("products/:slug/questions")
  @ApiOperation({ summary: "List approved questions and answers for a published product" })
  getProductQuestions(@Param("slug") slug: string) {
    return this.questions.getProductQuestions(slug);
  }

  @Post("products/:slug/questions")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Ask a question about a published product" })
  createQuestion(
    @Request() request: ExpressRequest & { user: { sub: string } },
    @Param("slug") slug: string,
    @Body() body: unknown,
  ) {
    const parsed = questionInputSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException("متن پرسش باید بین ۱۰ تا ۱۰۰۰ کاراکتر باشد");
    return this.questions.createProductQuestion(request.user.sub, slug, parsed.data);
  }

  @Get("admin/questions")
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @RequirePermission("questions.read")
  @ApiBearerAuth()
  @ApiOperation({ summary: "List product questions for moderation" })
  getAdminQuestions() {
    return this.questions.getAdminQuestions();
  }

  @Patch("admin/questions/:id/status")
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @RequirePermission("questions.moderate")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Approve or reject a product question" })
  async updateQuestionStatus(
    @Request() request: ExpressRequest & { user: { sub: string } },
    @Param("id") id: string,
    @Body() body: unknown,
  ) {
    const parsed = questionModerationSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException("وضعیت پرسش نامعتبر است");
    const question = await this.questions.updateQuestionStatus(id, parsed.data);
    await this.audit.record(request.user.sub, {
      action: "question.status.update",
      entityType: "question",
      entityId: question.id,
      summary: `وضعیت پرسش به «${question.status}» تغییر کرد`,
    });
    return question;
  }

  @Patch("admin/questions/:id/answer")
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @RequirePermission("questions.moderate")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Publish or update the storefront answer for a product question" })
  async answerQuestion(
    @Request() request: ExpressRequest & { user: { sub: string } },
    @Param("id") id: string,
    @Body() body: unknown,
  ) {
    const parsed = questionAnswerSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException("متن پاسخ باید بین ۲ تا ۱۰۰۰ کاراکتر باشد");
    const question = await this.questions.answerQuestion(id, parsed.data);
    await this.audit.record(request.user.sub, {
      action: "question.answer",
      entityType: "question",
      entityId: question.id,
      summary: "پاسخ فروشگاه برای پرسش ثبت شد",
    });
    return question;
  }
}
