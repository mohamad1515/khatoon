import { BadRequestException, Body, Controller, Get, Param, Patch, Post, Request, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { questionAnswerSchema, questionInputSchema, questionModerationSchema } from "@khatoon/shared";
import type { Request as ExpressRequest } from "express";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { PermissionGuard } from "../auth/permission.guard";
import { RequirePermission } from "../auth/permission.decorator";
import { QuestionsService } from "./questions.service";

@ApiTags("questions")
@Controller()
export class QuestionsController {
  constructor(private readonly questions: QuestionsService) {}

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
  updateQuestionStatus(@Param("id") id: string, @Body() body: unknown) {
    const parsed = questionModerationSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException("وضعیت پرسش نامعتبر است");
    return this.questions.updateQuestionStatus(id, parsed.data);
  }

  @Patch("admin/questions/:id/answer")
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @RequirePermission("questions.moderate")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Publish or update the storefront answer for a product question" })
  answerQuestion(@Param("id") id: string, @Body() body: unknown) {
    const parsed = questionAnswerSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException("متن پاسخ باید بین ۲ تا ۱۰۰۰ کاراکتر باشد");
    return this.questions.answerQuestion(id, parsed.data);
  }
}
