import { Body, Controller, Get, Param, Patch, Post, Request, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { z } from "zod";
import type { Request as ExpressRequest } from "express";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { PermissionGuard } from "../auth/permission.guard";
import { RequirePermission } from "../auth/permission.decorator";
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

@ApiTags("admin")
@Controller("admin")
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get("users")
  @UseGuards(PermissionGuard)
  @RequirePermission("users.read")
  getUsers() {
    return this.admin.getUsers();
  }

  @Patch("users/:id/roles")
  @UseGuards(PermissionGuard)
  @RequirePermission("users.update")
  updateUserRoles(
    @Request() request: ExpressRequest & { user: { sub: string } },
    @Param("id") id: string,
    @Body() body: unknown,
  ) {
    return this.admin.updateUserRoles(id, roleUpdateSchema.parse(body), request.user.sub);
  }

  @Get("reports/summary")
  @UseGuards(PermissionGuard)
  @RequirePermission("reports.read")
  getReportSummary() {
    return this.admin.getReportSummary();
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
  createCoupon(@Body() body: unknown) {
    return this.admin.createCoupon(couponWriteSchema.parse(body));
  }

  @Patch("coupons/:id")
  @UseGuards(PermissionGuard)
  @RequirePermission("settings.update")
  updateCoupon(@Param("id") id: string, @Body() body: unknown) {
    return this.admin.updateCoupon(id, couponWriteSchema.partial().parse(body));
  }
}
