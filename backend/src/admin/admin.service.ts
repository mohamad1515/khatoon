import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { desc, eq, gte, sql } from "drizzle-orm";
import { DATABASE } from "../db/database.module";
import type { AppDatabase } from "../db/database";
import { users } from "../users/users.schema";
import { roles, userRoles } from "../roles/roles.schema";
import { coupons, orders, inventoryItems } from "../orders/orders.schema";
import { productReviews } from "../reviews/reviews.schema";
import { productQuestions } from "../questions/questions.schema";
import { buildOrderStatusSummary, buildSalesTrend, getTrendStartDate } from "./dashboard-rules";

@Injectable()
export class AdminService {
  constructor(@Inject(DATABASE) private readonly db: AppDatabase) {}

  async getUsers() {
    const allUsers = await this.db
      .select({
        id: users.id,
        fullName: users.fullName,
        email: users.email,
        emailVerifiedAt: users.emailVerifiedAt,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(sql`${users.createdAt} desc`);

    if (!allUsers.length) return [];

    const assignments = await this.db
      .select({
        userId: userRoles.userId,
        roleName: roles.name,
      })
      .from(userRoles)
      .innerJoin(roles, eq(userRoles.roleId, roles.id));

    const rolesByUser = new Map<string, string[]>();
    for (const assignment of assignments) {
      rolesByUser.set(
        assignment.userId,
        [...(rolesByUser.get(assignment.userId) ?? []), assignment.roleName],
      );
    }

    return allUsers.map((user) => ({
      ...user,
      roles: rolesByUser.get(user.id) ?? [],
    }));
  }

  async updateUserRoles(
    userId: string,
    input: { roleNames: Array<"Customer" | "Admin" | "Super Admin"> },
    actorId: string,
  ) {
    if (userId === actorId && !input.roleNames.includes("Super Admin") && !input.roleNames.includes("Admin")) {
      throw new BadRequestException("نمی‌توانید دسترسی مدیریتی حساب فعلی را حذف کنید");
    }

    return this.db.transaction(async (tx) => {
      const [target] = await tx.select({ id: users.id }).from(users).where(eq(users.id, userId)).limit(1);
      if (!target) throw new NotFoundException("کاربر یافت نشد");

      const selectedRoles = await tx
        .select({ id: roles.id, name: roles.name })
        .from(roles)
        .where(sql`${roles.name} in (${sql.join(input.roleNames.map((name) => sql`${name}`), sql`, `)})`);
      if (selectedRoles.length !== input.roleNames.length) {
        throw new BadRequestException("یکی از نقش‌های انتخاب‌شده معتبر نیست");
      }

      await tx.delete(userRoles).where(eq(userRoles.userId, userId));
      await tx.insert(userRoles).values(selectedRoles.map((role) => ({ userId, roleId: role.id })));

      return {
        id: userId,
        roles: selectedRoles.map((role) => role.name),
      };
    });
  }

  async getReportSummary() {
    const [userCount] = await this.db
      .select({ value: sql<number>`count(*)::int` })
      .from(users);
    const [orderCount] = await this.db
      .select({ value: sql<number>`count(*)::int` })
      .from(orders);
    const [paidRevenue] = await this.db
      .select({
        value: sql<number>`coalesce(sum(${orders.totalToman})::int, 0)`,
      })
      .from(orders)
      .where(eq(orders.paymentStatus, "paid"));
    const [pendingCount] = await this.db
      .select({ value: sql<number>`count(*)::int` })
      .from(orders)
      .where(eq(orders.status, "pending"));
    const [lowStockCount] = await this.db
      .select({ value: sql<number>`count(*)::int` })
      .from(inventoryItems)
      .where(sql`${inventoryItems.quantity} - ${inventoryItems.reservedQuantity} <= 5`);

    return {
      userCount: userCount.value,
      orderCount: orderCount.value,
      paidRevenueToman: paidRevenue.value,
      pendingOrderCount: pendingCount.value,
      lowStockCount: lowStockCount.value,
    };
  }

  async getReportDashboard() {
    const summary = await this.getReportSummary();
    const now = new Date();
    const trendStart = getTrendStartDate(now);
    const trendRows = await this.db
      .select({
        day: sql<string>`to_char(${orders.createdAt} at time zone 'UTC', 'YYYY-MM-DD')`,
        revenueToman: sql<number>`coalesce(sum(case when ${orders.paymentStatus} = 'paid' then ${orders.totalToman} else 0 end), 0)::int`,
        orderCount: sql<number>`count(*)::int`,
      })
      .from(orders)
      .where(gte(orders.createdAt, trendStart))
      .groupBy(sql`to_char(${orders.createdAt} at time zone 'UTC', 'YYYY-MM-DD')`);
    const statusRows = await this.db
      .select({ status: orders.status, count: sql<number>`count(*)::int` })
      .from(orders)
      .groupBy(orders.status);
    const recentOrders = await this.db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        customerName: users.fullName,
        totalToman: orders.totalToman,
        status: orders.status,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .leftJoin(users, eq(orders.userId, users.id))
      .orderBy(desc(orders.createdAt))
      .limit(5);
    const [pendingReviews] = await this.db
      .select({ value: sql<number>`count(*)::int` })
      .from(productReviews)
      .where(eq(productReviews.status, "pending"));
    const [pendingQuestions] = await this.db
      .select({ value: sql<number>`count(*)::int` })
      .from(productQuestions)
      .where(eq(productQuestions.status, "pending"));

    return {
      summary,
      pendingReviewCount: pendingReviews.value,
      pendingQuestionCount: pendingQuestions.value,
      salesTrend: buildSalesTrend(trendRows, now),
      orderStatuses: buildOrderStatusSummary(statusRows),
      recentOrders,
    };
  }

  async getCoupons() {
    return this.db.select().from(coupons).orderBy(sql`${coupons.createdAt} desc`);
  }

  async createCoupon(input: {
    code: string;
    discountType: "percent" | "fixed";
    discountValue: number;
    minimumSubtotalToman: number;
    maximumDiscountToman?: number | null;
    usageLimit?: number | null;
    startsAt?: string | null;
    expiresAt?: string | null;
    isActive: boolean;
  }) {
    if (input.discountType === "percent" && input.discountValue > 100) {
      throw new BadRequestException("درصد تخفیف نمی‌تواند بیش از 100 باشد");
    }
    if (input.startsAt && input.expiresAt && new Date(input.startsAt) >= new Date(input.expiresAt)) {
      throw new BadRequestException("زمان پایان تخفیف باید بعد از زمان شروع باشد");
    }
    try {
      const [coupon] = await this.db.insert(coupons).values({
        code: input.code.trim().toUpperCase(),
        discountType: input.discountType,
        discountValue: input.discountValue,
        minimumSubtotalToman: input.minimumSubtotalToman,
        maximumDiscountToman: input.maximumDiscountToman ?? null,
        usageLimit: input.usageLimit ?? null,
        startsAt: input.startsAt ? new Date(input.startsAt) : null,
        expiresAt: input.expiresAt ? new Date(input.expiresAt) : null,
        isActive: input.isActive,
      }).returning();
      return coupon;
    } catch (error) {
      if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") {
        throw new ConflictException("این کد تخفیف قبلاً ثبت شده است");
      }
      throw error;
    }
  }

  async updateCoupon(id: string, input: {
    code?: string;
    discountType?: "percent" | "fixed";
    discountValue?: number;
    minimumSubtotalToman?: number;
    maximumDiscountToman?: number | null;
    usageLimit?: number | null;
    startsAt?: string | null;
    expiresAt?: string | null;
    isActive?: boolean;
  }) {
    if (input.discountType === "percent" && input.discountValue !== undefined && input.discountValue > 100) {
      throw new BadRequestException("درصد تخفیف نمی‌تواند بیش از 100 باشد");
    }
    const [existing] = await this.db.select({ id: coupons.id }).from(coupons).where(eq(coupons.id, id)).limit(1);
    if (!existing) throw new NotFoundException("کد تخفیف یافت نشد");

    const [coupon] = await this.db.update(coupons).set({
      ...(input.code ? { code: input.code.trim().toUpperCase() } : {}),
      ...(input.discountType ? { discountType: input.discountType } : {}),
      ...(input.discountValue !== undefined ? { discountValue: input.discountValue } : {}),
      ...(input.minimumSubtotalToman !== undefined ? { minimumSubtotalToman: input.minimumSubtotalToman } : {}),
      ...(input.maximumDiscountToman !== undefined ? { maximumDiscountToman: input.maximumDiscountToman } : {}),
      ...(input.usageLimit !== undefined ? { usageLimit: input.usageLimit } : {}),
      ...(input.startsAt !== undefined ? { startsAt: input.startsAt ? new Date(input.startsAt) : null } : {}),
      ...(input.expiresAt !== undefined ? { expiresAt: input.expiresAt ? new Date(input.expiresAt) : null } : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      updatedAt: new Date(),
    }).where(eq(coupons.id, id)).returning();
    return coupon;
  }
}
