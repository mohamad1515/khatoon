import { Body, Controller, Get, Param, Patch, Post, Request, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { z } from "zod";
import type { Request as ExpressRequest } from "express";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { PermissionGuard } from "../auth/permission.guard";
import { RequirePermission } from "../auth/permission.decorator";
import { AuditService } from "../audit/audit.service";
import { AdminService } from "./admin.service";

const roleUpdateSchema = z.object({
  roleNames: z.array(z.enum(["Customer", "Admin", "Super Admin"])).min(1).max(3),
});
const couponWriteSchema = z.object({
  code: z.string().trim().min(3).max(40).regex(/^[A-Za-z0-9_-]+$/),
  discountType: z.enum(["percent", "fixed"]),
  discountValue: z.number().int().min(1).max(1_000_000),
  minimumSubtotalToman: z.number().int().min(0).default(0),
  maximumDiscountToman: z.number().int().min(1).nullable().optional(),
  usageLimit: z.number().int().min(1).nullable().optional(),
  startsAt: z.string().datetime().nullable().optional(),
  expiresAt: z.string().datetime().nullable().optional(),
  isActive: z.boolean().default(true),
});
// Patch schema keeps optional fields free of defaults so partial updates never reset stored coupon values.
const couponPatchSchema = z.object({
  code: z.string().trim().min(3).max(40).regex(/^[A-Za-z0-9_-]+$/).optional(),
  discountType: z.enum(["percent", "fixed"]).optional(),
  discountValue: z.number().int().min(1).max(1_000_000).optional(),
  minimumSubtotalToman: z.number().int().min(0).optional(),
  maximumDiscountToman: z.number().int().min(1).nullable().optional(),
  usageLimit: z.number().int().min(1).nullable().optional(),
  startsAt: z.string().datetime().nullable().optional(),
  expiresAt: z.string().datetime().nullable().optional(),
  isActive: z.boolean().optional(),
});

@ApiTags("admin")
@Controller("admin")
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AdminController {
  constructor(
    private readonly admin: AdminService,
    private readonly audit: AuditService,
  ) {}

  @Get("users")
  @UseGuards(PermissionGuard)
  @RequirePermission("users.read")
  getUsers() {
    return this.admin.getUsers();
  }

  @Patch("users/:id/roles")
  @UseGuards(PermissionGuard)
  @RequirePermission("users.update")
  async updateUserRoles(
    @Request() request: ExpressRequest & { user: { sub: string } },
    @Param("id") id: string,
    @Body() body: unknown,
  ) {
    const result = await this.admin.updateUserRoles(id, roleUpdateSchema.parse(body), request.user.sub);
    await this.audit.record(request.user.sub, {
      action: "user.roles.update",
      entityType: "user",
      entityId: result.id,
      summary: `نقش‌های کاربر به «${result.roles.join("، ")}» تغییر کرد`,
    });
    return result;
  }

  @Get("reports/summary")
  @UseGuards(PermissionGuard)
  @RequirePermission("reports.read")
  getReportSummary() {
    return this.admin.getReportSummary();
  }

  @Get("reports/dashboard")
  @UseGuards(PermissionGuard)
  @RequirePermission("reports.read")
  getReportDashboard() {
    return this.admin.getReportDashboard();
  }

  @Get("coupons")
  @UseGuards(PermissionGuard)
  @RequirePermission("settings.update")
  getCoupons() {
    return this.admin.getCoupons();
  }

  @Post("coupons")
  @UseGuards(PermissionGuard)
  @RequirePermission("settings.update")
  async createCoupon(@Request() request: ExpressRequest & { user: { sub: string } }, @Body() body: unknown) {
    const coupon = await this.admin.createCoupon(couponWriteSchema.parse(body));
    await this.audit.record(request.user.sub, {
      action: "coupon.create",
      entityType: "coupon",
      entityId: coupon.id,
      summary: `کد تخفیف «${coupon.code}» ایجاد شد`,
    });
    return coupon;
  }

  @Patch("coupons/:id")
  @UseGuards(PermissionGuard)
  @RequirePermission("settings.update")
  async updateCoupon(
    @Request() request: ExpressRequest & { user: { sub: string } },
    @Param("id") id: string,
    @Body() body: unknown,
  ) {
    const input = couponPatchSchema.parse(body);
    const coupon = await this.admin.updateCoupon(id, input);
    const changedFields = Object.keys(input);
    await this.audit.record(request.user.sub, {
      action: "coupon.update",
      entityType: "coupon",
      entityId: coupon.id,
      summary: changedFields.length
        ? `کد تخفیف «${coupon.code}» به‌روزرسانی شد (${changedFields.join("، ")})`
        : `کد تخفیف «${coupon.code}» ذخیره شد`,
    });
    return coupon;
  }
}
