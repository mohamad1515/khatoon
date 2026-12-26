import { Inject, Injectable, InternalServerErrorException } from "@nestjs/common";
import { eq } from "drizzle-orm";
import type { StoreSettingsUpdate } from "@khatoon/shared";
import { DATABASE } from "../db/database.module";
import type { AppDatabase } from "../db/database";
import { STORE_SETTINGS_KEY, storeSettings } from "./settings.schema";

@Injectable()
export class SettingsService {
  constructor(@Inject(DATABASE) private readonly db: AppDatabase) {}

  private async ensureRow(): Promise<void> {
    await this.db.insert(storeSettings).values({ key: STORE_SETTINGS_KEY }).onConflictDoNothing();
  }

  async getSettings() {
    await this.ensureRow();
    const [row] = await this.db
      .select()
      .from(storeSettings)
      .where(eq(storeSettings.key, STORE_SETTINGS_KEY))
      .limit(1);
    if (!row) throw new InternalServerErrorException("تنظیمات فروشگاه در دسترس نیست");
    return row;
  }

  async getPublicSettings() {
    const settings = await this.getSettings();
    return {
      storeName: settings.storeName,
      tagline: settings.tagline,
      contactPhone: settings.contactPhone,
      contactEmail: settings.contactEmail,
      address: settings.address,
      instagramUrl: settings.instagramUrl,
      telegramUrl: settings.telegramUrl,
      whatsappUrl: settings.whatsappUrl,
      aboutText: settings.aboutText,
      termsText: settings.termsText,
      shippingCostToman: settings.shippingCostToman,
      freeShippingThresholdToman: settings.freeShippingThresholdToman,
      isStoreEnabled: settings.isStoreEnabled,
      maintenanceMessage: settings.maintenanceMessage,
      announcementText: settings.announcementText,
      announcementBackgroundColor: settings.announcementBackgroundColor,
      isAnnouncementEnabled: settings.isAnnouncementEnabled,
    };
  }

  async updateSettings(input: StoreSettingsUpdate) {
    await this.ensureRow();
    const [row] = await this.db
      .update(storeSettings)
      .set({
        ...(input.storeName !== undefined ? { storeName: input.storeName } : {}),
        ...(input.tagline !== undefined ? { tagline: input.tagline } : {}),
        ...(input.shippingCostToman !== undefined ? { shippingCostToman: input.shippingCostToman } : {}),
        ...(input.freeShippingThresholdToman !== undefined ? { freeShippingThresholdToman: input.freeShippingThresholdToman } : {}),
        ...(input.contactPhone !== undefined ? { contactPhone: input.contactPhone } : {}),
        ...(input.contactEmail !== undefined ? { contactEmail: input.contactEmail } : {}),
        ...(input.address !== undefined ? { address: input.address } : {}),
        ...(input.instagramUrl !== undefined ? { instagramUrl: input.instagramUrl } : {}),
        ...(input.telegramUrl !== undefined ? { telegramUrl: input.telegramUrl } : {}),
        ...(input.whatsappUrl !== undefined ? { whatsappUrl: input.whatsappUrl } : {}),
        ...(input.aboutText !== undefined ? { aboutText: input.aboutText } : {}),
        ...(input.termsText !== undefined ? { termsText: input.termsText } : {}),
        ...(input.isStoreEnabled !== undefined ? { isStoreEnabled: input.isStoreEnabled } : {}),
        ...(input.maintenanceMessage !== undefined ? { maintenanceMessage: input.maintenanceMessage } : {}),
        ...(input.announcementText !== undefined ? { announcementText: input.announcementText } : {}),
        ...(input.announcementBackgroundColor !== undefined
          ? { announcementBackgroundColor: input.announcementBackgroundColor }
          : {}),
        ...(input.isAnnouncementEnabled !== undefined ? { isAnnouncementEnabled: input.isAnnouncementEnabled } : {}),
        updatedAt: new Date(),
      })
      .where(eq(storeSettings.key, STORE_SETTINGS_KEY))
      .returning();
    if (!row) throw new InternalServerErrorException("به‌روزرسانی تنظیمات فروشگاه ناموفق بود");
    return row;
  }
}
