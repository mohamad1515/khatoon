import { Body, Controller, Get, Param, Patch, Post, Request, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { reviewInputSchema, reviewModerationSchema } from "@khatoon/shared";
import type { Request as ExpressRequest } from "express";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { PermissionGuard } from "../auth/permission.guard";
import { RequirePermission } from "../auth/permission.decorator";
import { AuditService } from "../audit/audit.service";
import { ReviewsService } from "./reviews.service";

@ApiTags("reviews")
@Controller()
export class ReviewsController {
  constructor(
    private readonly reviews: ReviewsService,
    private readonly audit: AuditService,
  ) {}

  @Get("products/:slug/reviews")
  @ApiOperation({ summary: "List approved reviews and rating summary for a published product" })
  getProductReviews(@Param("slug") slug: string) {
    return this.reviews.getProductReviews(slug);
  }

  @Post("products/:slug/reviews")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Submit a review for a purchased product" })
  createReview(
    @Request() request: ExpressRequest & { user: { sub: string } },
    @Param("slug") slug: string,
    @Body() body: unknown,
  ) {
    return this.reviews.createProductReview(request.user.sub, slug, reviewInputSchema.parse(body));
  }

  @Get("admin/reviews")
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @RequirePermission("reviews.read")
  @ApiBearerAuth()
  @ApiOperation({ summary: "List reviews for moderation" })
  getAdminReviews() {
    return this.reviews.getAdminReviews();
  }

  @Patch("admin/reviews/:id/status")
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @RequirePermission("reviews.moderate")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Approve or reject a review" })
  async updateReviewStatus(
    @Request() request: ExpressRequest & { user: { sub: string } },
    @Param("id") id: string,
    @Body() body: unknown,
  ) {
    const review = await this.reviews.updateReviewStatus(id, reviewModerationSchema.parse(body));
    await this.audit.record(request.user.sub, {
      action: "review.status.update",
      entityType: "review",
      entityId: review.id,
      summary: `وضعیت نظر به «${review.status}» تغییر کرد`,
    });
    return review;
  }
}
