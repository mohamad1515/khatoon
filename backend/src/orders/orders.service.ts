import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { and, eq, inArray, sql } from "drizzle-orm";
import type { AddressInput, AddressUpdate, CheckoutInput, OrderStatusUpdate } from "@khatoon/shared";
import { DATABASE } from "../db/database.module";
import type { AppDatabase } from "../db/database";
import { environmentSchema } from "@khatoon/shared";
import { catalogProducts } from "../catalog/catalog.schema";
import { cartItems, carts } from "../cart/cart.schema";
import { addresses, coupons, inventoryItems, orderItems, orders, paymentAttempts, shipments } from "./orders.schema";
import { users } from "../users/users.schema";
import { getOrderStatusUpdateError } from "./order-status";
import { resolveShippingCost } from "../settings/settings-rules";
import { STORE_SETTINGS_KEY, storeSettings } from "../settings/settings.schema";

@Injectable()
export class OrdersService {
  constructor(@Inject(DATABASE) private readonly db: AppDatabase) {}

  async getAddresses(userId: string) {
    return this.db.select().from(addresses).where(eq(addresses.userId, userId)).orderBy(sql`${addresses.isDefault} desc`, sql`${addresses.createdAt} desc`);
  }

  async createAddress(userId: string, input: AddressInput) {
    if (input.isDefault) {
      await this.db.update(addresses).set({ isDefault: false }).where(eq(addresses.userId, userId));
    }
    const [address] = await this.db.insert(addresses).values({ ...input, userId }).returning();
    return address;
  }

  async updateAddress(userId: string, addressId: string, input: AddressUpdate) {
    return this.db.transaction(async (tx) => {
      const [existing] = await tx
        .select()
        .from(addresses)
        .where(and(eq(addresses.id, addressId), eq(addresses.userId, userId)))
        .limit(1);
      if (!existing) throw new NotFoundException("آدرس یافت نشد");

      const now = new Date();
      if (input.isDefault === true) {
        await tx
          .update(addresses)
          .set({ isDefault: false, updatedAt: now })
          .where(and(eq(addresses.userId, userId), eq(addresses.isDefault, true)));
      }

      const [updated] = await tx
        .update(addresses)
        .set({
          ...(input.recipientName !== undefined ? { recipientName: input.recipientName } : {}),
          ...(input.phone !== undefined ? { phone: input.phone } : {}),
          ...(input.province !== undefined ? { province: input.province } : {}),
          ...(input.city !== undefined ? { city: input.city } : {}),
          ...(input.postalCode !== undefined ? { postalCode: input.postalCode } : {}),
          ...(input.addressLine !== undefined ? { addressLine: input.addressLine } : {}),
          ...(input.isDefault !== undefined ? { isDefault: input.isDefault } : {}),
          updatedAt: now,
        })
        .where(and(eq(addresses.id, addressId), eq(addresses.userId, userId)))
        .returning();
      if (!updated) throw new NotFoundException("آدرس یافت نشد");
      return updated;
    });
  }

  async deleteAddress(userId: string, addressId: string) {
    return this.db.transaction(async (tx) => {
      const [existing] = await tx
        .select()
        .from(addresses)
        .where(and(eq(addresses.id, addressId), eq(addresses.userId, userId)))
        .limit(1);
      if (!existing) throw new NotFoundException("آدرس یافت نشد");

      await tx.delete(addresses).where(and(eq(addresses.id, addressId), eq(addresses.userId, userId)));

      if (existing.isDefault) {
        const [replacement] = await tx
          .select({ id: addresses.id })
          .from(addresses)
          .where(eq(addresses.userId, userId))
          .orderBy(sql`${addresses.createdAt} desc`)
          .limit(1);
        if (replacement) {
          await tx
            .update(addresses)
            .set({ isDefault: true, updatedAt: new Date() })
            .where(eq(addresses.id, replacement.id));
        }
      }
      return { success: true };
    });
  }

  async checkout(userId: string, input: CheckoutInput) {
    return this.db.transaction(async (tx) => {
      const [address] = await tx
        .select({ id: addresses.id })
        .from(addresses)
        .where(and(eq(addresses.id, input.addressId), eq(addresses.userId, userId)))
        .limit(1);
      if (!address) throw new NotFoundException("آدرس انتخاب‌شده یافت نشد");

      const [cart] = await tx
        .select({ id: carts.id })
        .from(carts)
        .where(eq(carts.userId, userId))
        .limit(1)
        .for("update");
      if (!cart) throw new BadRequestException("سبد خرید خالی است");

      const items = await tx
        .select({
          productSlug: cartItems.productSlug,
          quantity: cartItems.quantity,
          name: catalogProducts.name,
          weight: catalogProducts.weight,
          priceToman: catalogProducts.priceToman,
          isPublished: catalogProducts.isPublished,
        })
        .from(cartItems)
        .innerJoin(catalogProducts, eq(cartItems.productSlug, catalogProducts.slug))
        .where(eq(cartItems.cartId, cart.id));
      if (!items.length) throw new BadRequestException("سبد خرید خالی است");

      const snapshots = [];
      for (const item of items) {
        if (!item.isPublished || item.priceToman === null) throw new BadRequestException(`محصول «${item.name}» قابل ثبت سفارش نیست`);
        const [inventory] = await tx
          .select()
          .from(inventoryItems)
          .where(eq(inventoryItems.productSlug, item.productSlug))
          .limit(1);
        if (!inventory || inventory.quantity - inventory.reservedQuantity < item.quantity) {
          throw new BadRequestException(`موجودی محصول «${item.name}» کافی نیست`);
        }
        snapshots.push({
          productSlug: item.productSlug,
          productName: item.name,
          weight: item.weight,
          unitPriceToman: item.priceToman,
          quantity: item.quantity,
          lineTotalToman: item.priceToman * item.quantity,
        });
      }

      for (const item of snapshots) {
        const [reserved] = await tx.update(inventoryItems)
          .set({ reservedQuantity: sql`${inventoryItems.reservedQuantity} + ${item.quantity}`, updatedAt: new Date() })
          .where(and(
            eq(inventoryItems.productSlug, item.productSlug),
            sql`${inventoryItems.quantity} - ${inventoryItems.reservedQuantity} >= ${item.quantity}`,
          ))
          .returning({ productSlug: inventoryItems.productSlug });
        if (!reserved) {
            throw new BadRequestException(`موجودی محصول «${item.productName}» همزمان تغییر کرده و کافی نیست`);
        }
      }

      const subtotal = snapshots.reduce((sum, item) => sum + item.lineTotalToman, 0);
      const [settingsRow] = await tx
        .select({
          shippingCostToman: storeSettings.shippingCostToman,
          freeShippingThresholdToman: storeSettings.freeShippingThresholdToman,
        })
        .from(storeSettings)
        .where(eq(storeSettings.key, STORE_SETTINGS_KEY))
        .limit(1);
      const fallbackShippingCost = environmentSchema.parse(process.env).SHIPPING_COST_TOMAN;
      const shippingCostToman = resolveShippingCost(subtotal, {
        shippingCostToman: settingsRow?.shippingCostToman ?? fallbackShippingCost,
        freeShippingThresholdToman: settingsRow?.freeShippingThresholdToman ?? null,
      });
      let discountToman = 0;
      let couponCode: string | null = null;
      if (input.couponCode) {
        const normalizedCode = input.couponCode.trim().toUpperCase();
        const [coupon] = await tx
          .select()
          .from(coupons)
          .where(and(eq(coupons.code, normalizedCode), eq(coupons.isActive, true)))
          .limit(1)
          .for("update");
        if (!coupon) throw new BadRequestException("کد تخفیف نامعتبر است");
        const now = new Date();
        if (coupon.startsAt && coupon.startsAt > now) throw new BadRequestException("کد تخفیف هنوز فعال نیست");
        if (coupon.expiresAt && coupon.expiresAt <= now) throw new BadRequestException("کد تخفیف منقضی شده است");
        if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
          throw new BadRequestException("ظرفیت استفاده از این کد تخفیف تمام شده است");
        }
        if (subtotal < coupon.minimumSubtotalToman) {
          throw new BadRequestException(`حداقل مبلغ خرید برای این کد تخفیف ${coupon.minimumSubtotalToman.toLocaleString("fa-IR")} تومان است`);
        }
        if (coupon.discountType === "percent") {
          if (coupon.discountValue < 1 || coupon.discountValue > 100) {
            throw new BadRequestException("کد تخفیف نامعتبر است");
          }
          discountToman = Math.floor(subtotal * coupon.discountValue / 100);
        } else if (coupon.discountType === "fixed") {
          discountToman = coupon.discountValue;
        } else {
          throw new BadRequestException("کد تخفیف نامعتبر است");
        }
        if (coupon.maximumDiscountToman !== null) {
          discountToman = Math.min(discountToman, coupon.maximumDiscountToman);
        }
        discountToman = Math.min(discountToman, subtotal);
        couponCode = normalizedCode;
        await tx.update(coupons)
          .set({ usedCount: coupon.usedCount + 1, updatedAt: now })
          .where(eq(coupons.id, coupon.id));
      }
      const orderNumber = `KH-${Date.now().toString().slice(-10)}-${Math.floor(Math.random() * 1000).toString().padStart(3, "0")}`;
      const [order] = await tx.insert(orders).values({
        orderNumber,
        userId,
        addressId: address.id,
        subtotalToman: subtotal,
        discountToman,
        couponCode,
        shippingCostToman,
        totalToman: subtotal - discountToman + shippingCostToman,
      }).returning();
      await tx.insert(orderItems).values(snapshots.map((item) => ({ ...item, orderId: order.id })));
      await tx.insert(paymentAttempts).values({
        orderId: order.id,
        provider: "not-configured",
        status: "pending",
        amountToman: order.totalToman,
      });
      await tx.insert(shipments).values({ orderId: order.id });
      await tx.delete(cartItems).where(eq(cartItems.cartId, cart.id));
      return { ...order, items: snapshots };
    });
  }

  async getOrders(userId: string) {
    return this.db.select().from(orders).where(eq(orders.userId, userId)).orderBy(sql`${orders.createdAt} desc`);
  }

  async getOrderForUser(userId: string, orderId: string) {
    const [order] = await this.db.select().from(orders).where(and(eq(orders.id, orderId), eq(orders.userId, userId))).limit(1);
    if (!order) throw new NotFoundException("سفارش یافت نشد");
    const items = await this.db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
    const [shipment] = await this.db.select().from(shipments).where(eq(shipments.orderId, order.id)).limit(1);
    return { ...order, items, shipment: shipment ?? null };
  }

  async getAllOrders() {
    const allOrders = await this.db.select().from(orders).orderBy(sql`${orders.createdAt} desc`);
    if (!allOrders.length) return [];

    const orderIds = allOrders.map((order) => order.id);
    const userIds = [...new Set(allOrders.map((order) => order.userId))];
    const addressIds = [...new Set(allOrders.flatMap((order) => order.addressId ? [order.addressId] : []))];
    const [items, allShipments, allAddresses, customers] = await Promise.all([
      this.db.select().from(orderItems).where(inArray(orderItems.orderId, orderIds)),
      this.db.select().from(shipments).where(inArray(shipments.orderId, orderIds)),
      addressIds.length
        ? this.db.select().from(addresses).where(inArray(addresses.id, addressIds))
        : Promise.resolve([]),
      this.db.select({
        id: users.id,
        fullName: users.fullName,
        email: users.email,
      }).from(users).where(inArray(users.id, userIds)),
    ]);

    const itemsByOrder = new Map<string, typeof items>();
    for (const item of items) {
      const orderItemsForOrder = itemsByOrder.get(item.orderId) ?? [];
      orderItemsForOrder.push(item);
      itemsByOrder.set(item.orderId, orderItemsForOrder);
    }
    const shipmentByOrder = new Map(allShipments.map((shipment) => [shipment.orderId, shipment]));
    const addressById = new Map(allAddresses.map((address) => [address.id, address]));
    const customerById = new Map(customers.map((customer) => [customer.id, customer]));

    return allOrders.map((order) => ({
      ...order,
      customer: customerById.get(order.userId) ?? null,
      address: order.addressId ? addressById.get(order.addressId) ?? null : null,
      items: itemsByOrder.get(order.id) ?? [],
      shipment: shipmentByOrder.get(order.id) ?? null,
    }));
  }

  async updateOrderStatus(orderId: string, input: OrderStatusUpdate) {
    const { status, paymentStatus, carrier, trackingNumber } = input;
    return this.db.transaction(async (tx) => {
      const [existing] = await tx.select().from(orders).where(eq(orders.id, orderId)).limit(1);
      if (!existing) throw new NotFoundException("سفارش یافت نشد");
      const nextPaymentStatus = paymentStatus ?? existing.paymentStatus;
      const updateError = getOrderStatusUpdateError(existing.status, status, existing.paymentStatus, nextPaymentStatus);
      if (updateError === "invalid-transition") {
        throw new BadRequestException("تغییر وضعیت سفارش مجاز نیست");
      }
      if (updateError === "payment-required") {
        throw new BadRequestException("ارسال سفارش فقط پس از تأیید پرداخت ممکن است");
      }
      if (updateError === "refund-required") {
        throw new BadRequestException("لغو سفارش پرداخت‌شده پس از ثبت بازپرداخت ممکن است");
      }

      if (status === "cancelled" && existing.status !== "cancelled") {
        const items = await tx.select({
          productSlug: orderItems.productSlug,
          quantity: orderItems.quantity,
        }).from(orderItems).where(eq(orderItems.orderId, orderId));
        for (const item of items) {
          await tx.update(inventoryItems)
            .set({ reservedQuantity: sql`greatest(${inventoryItems.reservedQuantity} - ${item.quantity}, 0)`, updatedAt: new Date() })
            .where(eq(inventoryItems.productSlug, item.productSlug));
        }
      }

      if ((status === "shipped" || status === "delivered") && existing.status !== "shipped" && existing.status !== "delivered") {
        const items = await tx.select({
          productSlug: orderItems.productSlug,
          quantity: orderItems.quantity,
        }).from(orderItems).where(eq(orderItems.orderId, orderId));
        for (const item of items) {
          await tx.update(inventoryItems).set({
            quantity: sql`greatest(${inventoryItems.quantity} - ${item.quantity}, 0)`,
            reservedQuantity: sql`greatest(${inventoryItems.reservedQuantity} - ${item.quantity}, 0)`,
            updatedAt: new Date(),
          }).where(eq(inventoryItems.productSlug, item.productSlug));
        }
      }

      if (status === "shipped" || status === "delivered") {
        const statusChangedAt = new Date();
        await tx.insert(shipments).values({
          orderId,
          ...(carrier ? { carrier } : {}),
          ...(trackingNumber ? { trackingNumber } : {}),
          status,
          shippedAt: statusChangedAt,
          ...(status === "delivered" ? { deliveredAt: statusChangedAt } : {}),
          updatedAt: statusChangedAt,
        }).onConflictDoUpdate({
          target: shipments.orderId,
          set: {
            ...(carrier ? { carrier } : {}),
            ...(trackingNumber ? { trackingNumber } : {}),
            status,
            shippedAt: sql`coalesce(${shipments.shippedAt}, ${statusChangedAt})`,
            ...(status === "delivered" ? { deliveredAt: sql`coalesce(${shipments.deliveredAt}, ${statusChangedAt})` } : {}),
            updatedAt: statusChangedAt,
          },
        });
      }

      if (paymentStatus) {
        await tx.update(paymentAttempts).set({
          status: paymentStatus,
          updatedAt: new Date(),
        }).where(eq(paymentAttempts.orderId, orderId));
      }

      const [order] = await tx.update(orders).set({
        status,
        ...(paymentStatus ? { paymentStatus } : {}),
        updatedAt: new Date(),
      }).where(eq(orders.id, orderId)).returning();
      return order;
    });
  }
}
