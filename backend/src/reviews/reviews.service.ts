import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { and, desc, eq, inArray, ne } from "drizzle-orm";
import type { ReviewInput, ReviewModeration } from "@khatoon/shared";
import { DATABASE } from "../db/database.module";
import type { AppDatabase } from "../db/database";
import { catalogProducts } from "../catalog/catalog.schema";
import { orderItems, orders } from "../orders/orders.schema";
import { users } from "../users/users.schema";
import { getReviewSubmissionError, summarizeRatings } from "./review-rules";
import { productReviews } from "./reviews.schema";

@Injectable()
export class ReviewsService {
  constructor(@Inject(DATABASE) private readonly db: AppDatabase) {}

  private async ensurePublishedProduct(slug: string) {
    const [product] = await this.db
      .select({ slug: catalogProducts.slug, name: catalogProducts.name })
      .from(catalogProducts)
      .where(and(eq(catalogProducts.slug, slug), eq(catalogProducts.isPublished, true)))
      .limit(1);
    if (!product) throw new NotFoundException("محصول یافت نشد");
    return product;
  }

  private async getPurchaserKeys(productSlugs: string[]) {
    if (!productSlugs.length) return new Set<string>();
    const purchases = await this.db
      .select({ userId: orders.userId, productSlug: orderItems.productSlug })
      .from(orderItems)
      .innerJoin(orders, eq(orderItems.orderId, orders.id))
      .where(and(inArray(orderItems.productSlug, productSlugs), ne(orders.status, "cancelled")));
    return new Set(purchases.map((purchase) => `${purchase.userId}:${purchase.productSlug}`));
  }

  async getProductReviews(slug: string) {
    await this.ensurePublishedProduct(slug);
    const rows = await this.db
      .select({
        id: productReviews.id,
        productSlug: productReviews.productSlug,
        userId: productReviews.userId,
        rating: productReviews.rating,
        comment: productReviews.comment,
        createdAt: productReviews.createdAt,
        authorName: users.fullName,
      })
      .from(productReviews)
      .innerJoin(users, eq(productReviews.userId, users.id))
      .where(and(eq(productReviews.productSlug, slug), eq(productReviews.status, "approved")))
      .orderBy(desc(productReviews.createdAt));

    const purchasers = await this.getPurchaserKeys([slug]);
    return {
      reviews: rows.map((row) => ({
        id: row.id,
        productSlug: row.productSlug,
        rating: row.rating,
        comment: row.comment,
        authorName: row.authorName,
        verifiedPurchase: purchasers.has(`${row.userId}:${row.productSlug}`),
        createdAt: row.createdAt,
      })),
      summary: summarizeRatings(rows.map((row) => row.rating)),
    };
  }

  async createProductReview(userId: string, slug: string, input: ReviewInput) {
    const product = await this.ensurePublishedProduct(slug);
    const [existing] = await this.db
      .select({ id: productReviews.id })
      .from(productReviews)
      .where(and(eq(productReviews.productSlug, slug), eq(productReviews.userId, userId)))
      .limit(1);
    const purchasers = await this.getPurchaserKeys([slug]);
    const error = getReviewSubmissionError({
      hasPurchased: purchasers.has(`${userId}:${slug}`),
      alreadyReviewed: Boolean(existing),
    });
    if (error === "purchase-required") {
      throw new BadRequestException("ثبت نظر فقط برای خریداران این محصول ممکن است");
    }
    if (error === "already-reviewed") {
      throw new ConflictException("شما قبلاً برای این محصول نظر ثبت کرده‌اید");
    }

    const [author] = await this.db
      .select({ fullName: users.fullName })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    if (!author) throw new NotFoundException("کاربر یافت نشد");

    try {
      const [review] = await this.db.insert(productReviews).values({
        productSlug: slug,
        userId,
        rating: input.rating,
        comment: input.comment,
      }).returning();
      return {
        id: review.id,
        productSlug: review.productSlug,
        productName: product.name,
        rating: review.rating,
        comment: review.comment,
        status: review.status,
        authorName: author.fullName,
        verifiedPurchase: true,
        createdAt: review.createdAt,
      };
    } catch (cause) {
      if (typeof cause === "object" && cause !== null && "code" in cause && cause.code === "23505") {
        throw new ConflictException("شما قبلاً برای این محصول نظر ثبت کرده‌اید");
      }
      throw cause;
    }
  }

  async getAdminReviews() {
    const rows = await this.db
      .select({
        id: productReviews.id,
        productSlug: productReviews.productSlug,
        productName: catalogProducts.name,
        userId: productReviews.userId,
        authorName: users.fullName,
        authorEmail: users.email,
        rating: productReviews.rating,
        comment: productReviews.comment,
        status: productReviews.status,
        createdAt: productReviews.createdAt,
      })
      .from(productReviews)
      .innerJoin(users, eq(productReviews.userId, users.id))
      .innerJoin(catalogProducts, eq(productReviews.productSlug, catalogProducts.slug))
      .orderBy(desc(productReviews.createdAt));

    const productSlugs = [...new Set(rows.map((row) => row.productSlug))];
    const purchasers = await this.getPurchaserKeys(productSlugs);
    return rows.map((row) => ({
      ...row,
      verifiedPurchase: purchasers.has(`${row.userId}:${row.productSlug}`),
    }));
  }

  async updateReviewStatus(id: string, input: ReviewModeration) {
    const [review] = await this.db
      .update(productReviews)
      .set({ status: input.status, updatedAt: new Date() })
      .where(eq(productReviews.id, id))
      .returning();
    if (!review) throw new NotFoundException("نظر یافت نشد");
    return { id: review.id, status: review.status, updatedAt: review.updatedAt };
  }
}
