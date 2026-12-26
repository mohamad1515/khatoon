import { Body, Controller, Get, Patch, Request, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import type { Request as ExpressRequest } from "express";
import { storeSettingsUpdateSchema, type StoreSettingsUpdate } from "@khatoon/shared";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { PermissionGuard } from "../auth/permission.guard";
import { RequirePermission } from "../auth/permission.decorator";
import { AuditService } from "../audit/audit.service";
import { SettingsService } from "./settings.service";

type AdminRequest = ExpressRequest & { user: { sub: string } };

const settingsFieldLabels: Record<keyof StoreSettingsUpdate, string> = {
  storeName: "نام فروشگاه",
  tagline: "شعار فروشگاه",
  shippingCostToman: "هزینه ارسال",
  freeShippingThresholdToman: "آستانه ارسال رایگان",
  contactPhone: "تلفن تماس",
  contactEmail: "ایمیل تماس",
  address: "نشانی",
  instagramUrl: "اینستاگرام",
  telegramUrl: "تلگرام",
  whatsappUrl: "واتساپ",
  aboutText: "متن درباره ما",
  termsText: "متن قوانین",
  isStoreEnabled: "وضعیت فروش",
  maintenanceMessage: "پیام حالت تعمیر",
  announcementText: "متن نوار اطلاع‌رسانی",
  announcementBackgroundColor: "رنگ نوار اطلاع‌رسانی",
  isAnnouncementEnabled: "وضعیت نوار اطلاع‌رسانی",
};

@ApiTags("settings")
@Controller("admin/settings")
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class StoreSettingsController {
  constructor(
    private readonly settings: SettingsService,
    private readonly audit: AuditService,
  ) {}

  @Get()
  @UseGuards(PermissionGuard)
  @RequirePermission("settings.read")
  @ApiOperation({ summary: "Get store settings" })
  getSettings() {
    return this.settings.getSettings();
  }

  @Patch()
  @UseGuards(PermissionGuard)
  @RequirePermission("settings.update")
  @ApiOperation({ summary: "Update store settings" })
  async updateSettings(@Request() request: AdminRequest, @Body() body: unknown) {
    const input = storeSettingsUpdateSchema.parse(body);
    const settings = await this.settings.updateSettings(input);
    const changedFields = Object.keys(input) as Array<keyof StoreSettingsUpdate>;
    await this.audit.record(request.user.sub, {
      action: "settings.update",
      entityType: "settings",
      entityId: "store",
      summary: changedFields.length
        ? `تنظیمات فروشگاه به‌روزرسانی شد (${changedFields.map((field) => settingsFieldLabels[field] ?? field).join("، ")})`
        : "تنظیمات فروشگاه ذخیره شد",
    });
    return settings;
  }
}

@ApiTags("settings")
@Controller("settings")
export class PublicSettingsController {
  constructor(private readonly settings: SettingsService) {}

  @Get("public")
  @ApiOperation({ summary: "Get public store settings" })
  getPublicSettings() {
    return this.settings.getPublicSettings();
  }
}
