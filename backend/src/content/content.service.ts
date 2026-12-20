import { BadRequestException, Inject, Injectable, InternalServerErrorException, NotFoundException } from "@nestjs/common";
import { eq } from "drizzle-orm";
import type { BannersQuery, CampaignBannerUpdate, CampaignBannerWrite } from "@khatoon/shared";
import { DATABASE } from "../db/database.module";
import type { AppDatabase } from "../db/database";
import { campaignBanners } from "./content.schema";
import { filterVisibleBanners } from "./content-rules";

@Injectable()
export class ContentService {
  constructor(@Inject(DATABASE) private readonly db: AppDatabase) {}

  async getPublicBanners(query: BannersQuery) {
    const rows = await this.db.select().from(campaignBanners);
    const scoped = query.placement ? rows.filter((row) => row.placement === query.placement) : rows;
    return filterVisibleBanners(scoped, new Date());
  }

  async getAllBanners() {
    return this.db
      .select()
      .from(campaignBanners)
      .orderBy(campaignBanners.placement, campaignBanners.sortOrder, campaignBanners.createdAt);
  }

  async createBanner(input: CampaignBannerWrite) {
    this.validateWindow(input.startsAt ?? null, input.endsAt ?? null);
    const [banner] = await this.db.insert(campaignBanners).values({
      title: input.title,
      subtitle: input.subtitle ?? null,
      imageUrl: input.imageUrl ?? null,
      linkUrl: input.linkUrl ?? null,
      linkLabel: input.linkLabel ?? null,
      placement: input.placement,
      tone: input.tone ?? null,
      sortOrder: input.sortOrder,
      isActive: input.isActive,
      startsAt: input.startsAt ? new Date(input.startsAt) : null,
      endsAt: input.endsAt ? new Date(input.endsAt) : null,
    }).returning();
    if (!banner) throw new InternalServerErrorException("ایجاد بنر ناموفق بود");
    return banner;
  }

  async updateBanner(id: string, input: CampaignBannerUpdate) {
    const [existing] = await this.db.select().from(campaignBanners).where(eq(campaignBanners.id, id)).limit(1);
    if (!existing) throw new NotFoundException("بنر یافت نشد");

    const effectiveStartsAt = input.startsAt !== undefined ? (input.startsAt ? new Date(input.startsAt) : null) : existing.startsAt;
    const effectiveEndsAt = input.endsAt !== undefined ? (input.endsAt ? new Date(input.endsAt) : null) : existing.endsAt;
    if (effectiveStartsAt && effectiveEndsAt && effectiveEndsAt <= effectiveStartsAt) {
      throw new BadRequestException("زمان پایان بنر باید بعد از زمان شروع باشد");
    }

    const [banner] = await this.db
      .update(campaignBanners)
      .set({
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.subtitle !== undefined ? { subtitle: input.subtitle } : {}),
        ...(input.imageUrl !== undefined ? { imageUrl: input.imageUrl } : {}),
        ...(input.linkUrl !== undefined ? { linkUrl: input.linkUrl } : {}),
        ...(input.linkLabel !== undefined ? { linkLabel: input.linkLabel } : {}),
        ...(input.placement !== undefined ? { placement: input.placement } : {}),
        ...(input.tone !== undefined ? { tone: input.tone } : {}),
        ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
        ...(input.startsAt !== undefined ? { startsAt: input.startsAt ? new Date(input.startsAt) : null } : {}),
        ...(input.endsAt !== undefined ? { endsAt: input.endsAt ? new Date(input.endsAt) : null } : {}),
        updatedAt: new Date(),
      })
      .where(eq(campaignBanners.id, id))
      .returning();
    if (!banner) throw new InternalServerErrorException("به‌روزرسانی بنر ناموفق بود");
    return banner;
  }

  async deleteBanner(id: string) {
    const [banner] = await this.db.delete(campaignBanners).where(eq(campaignBanners.id, id)).returning();
    if (!banner) throw new NotFoundException("بنر یافت نشد");
    return banner;
  }

  private validateWindow(startsAt: string | null, endsAt: string | null) {
    if (startsAt && endsAt && new Date(endsAt) <= new Date(startsAt)) {
      throw new BadRequestException("زمان پایان بنر باید بعد از زمان شروع باشد");
    }
  }
}
