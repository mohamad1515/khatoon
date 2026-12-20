import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Request, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import type { Request as ExpressRequest } from "express";
import { bannersQuerySchema, campaignBannerUpdateSchema, campaignBannerWriteSchema } from "@khatoon/shared";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { PermissionGuard } from "../auth/permission.guard";
import { RequirePermission } from "../auth/permission.decorator";
import { AuditService } from "../audit/audit.service";
import { ContentService } from "./content.service";

type AdminRequest = ExpressRequest & { user: { sub: string } };

const placementLabels: Record<string, string> = {
  "home-strip": "نوار صفحهٔ اصلی",
  "home-campaign": "کمپین صفحهٔ اصلی",
};

@ApiTags("banners")
@Controller("banners")
export class PublicBannersController {
  constructor(private readonly content: ContentService) {}

  @Get()
  @ApiOperation({ summary: "List visible campaign banners" })
  getBanners(@Query() query: unknown) {
    return this.content.getPublicBanners(bannersQuerySchema.parse(query));
  }
}

@ApiTags("banners")
@Controller("admin/banners")
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AdminBannersController {
  constructor(
    private readonly content: ContentService,
    private readonly audit: AuditService,
  ) {}

  @Get()
  @UseGuards(PermissionGuard)
  @RequirePermission("content.read")
  @ApiOperation({ summary: "List all campaign banners" })
  getBanners() {
    return this.content.getAllBanners();
  }

  @Post()
  @UseGuards(PermissionGuard)
  @RequirePermission("content.update")
  @ApiOperation({ summary: "Create a campaign banner" })
  async createBanner(@Request() request: AdminRequest, @Body() body: unknown) {
    const banner = await this.content.createBanner(campaignBannerWriteSchema.parse(body));
    await this.audit.record(request.user.sub, {
      action: "banner.create",
      entityType: "banner",
      entityId: banner.id,
      summary: `بنر «${banner.title}» در ${placementLabels[banner.placement] ?? banner.placement} ایجاد شد`,
    });
    return banner;
  }

  @Patch(":id")
  @UseGuards(PermissionGuard)
  @RequirePermission("content.update")
  @ApiOperation({ summary: "Update a campaign banner" })
  async updateBanner(
    @Request() request: AdminRequest,
    @Param("id") id: string,
    @Body() body: unknown,
  ) {
    const input = campaignBannerUpdateSchema.parse(body);
    const banner = await this.content.updateBanner(id, input);
    const changedFields = Object.keys(input);
    await this.audit.record(request.user.sub, {
      action: "banner.update",
      entityType: "banner",
      entityId: banner.id,
      summary: changedFields.length
        ? `بنر «${banner.title}» به‌روزرسانی شد (${changedFields.join("، ")})`
        : `بنر «${banner.title}» ذخیره شد`,
    });
    return banner;
  }

  @Delete(":id")
  @UseGuards(PermissionGuard)
  @RequirePermission("content.update")
  @ApiOperation({ summary: "Delete a campaign banner" })
  async deleteBanner(@Request() request: AdminRequest, @Param("id") id: string) {
    const banner = await this.content.deleteBanner(id);
    await this.audit.record(request.user.sub, {
      action: "banner.delete",
      entityType: "banner",
      entityId: banner.id,
      summary: `بنر «${banner.title}» حذف شد`,
    });
    return banner;
  }
}
