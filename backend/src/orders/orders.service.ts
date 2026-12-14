import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { and, eq, sql } from "drizzle-orm";
import type { AddressInput, CheckoutInput, OrderStatusUpdate } from "@khatoon/shared";
import { DATABASE } from "../db/database.module";
import type { AppDatabase } from "../db/database";
import { environmentSchema } from "@khatoon/shared";
import { catalogProducts } from "../catalog/catalog.schema";
import { cartItems, carts } from "../cart/cart.schema";
import { addresses, inventoryItems, orderItems, orders, paymentAttempts, shipments } from "./orders.schema";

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

  async checkout(userId: string, input: CheckoutInput) {
    return this.db.transaction(async (tx) => {
      const [address] = await tx
        .select({ id: addresses.id })
        .from(addresses)
        .where(and(eq(addresses.id, input.addressId), eq(addresses.userId, userId)))
        .limit(1);
      if (!address) throw new NotFoundException("آدرس انتخاب‌شده یافت نشد");

      const [cart] = await tx.select({ id: carts.id }).from(carts).where(eq(carts.userId, userId)).limit(1);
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
        await tx.update(inventoryItems)
          .set({ reservedQuantity: sql`${inventoryItems.reservedQuantity} + ${item.quantity}`, updatedAt: new Date() })
          .where(eq(inventoryItems.productSlug, item.productSlug));
      }

      const subtotal = snapshots.reduce((sum, item) => sum + item.lineTotalToman, 0);
      const shippingCostToman = environmentSchema.parse(process.env).SHIPPING_COST_TOMAN;
      const orderNumber = `KH-${Date.now().toString().slice(-10)}-${Math.floor(Math.random() * 1000).toString().padStart(3, "0")}`;
      const [order] = await tx.insert(orders).values({
        orderNumber,
        userId,
        addressId: address.id,
        subtotalToman: subtotal,
        shippingCostToman,
        totalToman: subtotal + shippingCostToman,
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
    return this.db.select().from(orders).orderBy(sql`${orders.createdAt} desc`);
  }

  async updateOrderStatus(orderId: string, input: OrderStatusUpdate) {
    const { status, paymentStatus, carrier, trackingNumber } = input;
    return this.db.transaction(async (tx) => {
      const [existing] = await tx.select().from(orders).where(eq(orders.id, orderId)).limit(1);
      if (!existing) throw new NotFoundException("سفارش یافت نشد");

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
        await tx.insert(shipments).values({
          orderId,
          ...(carrier ? { carrier } : {}),
          ...(trackingNumber ? { trackingNumber } : {}),
          status,
          shippedAt: status === "shipped" || status === "delivered" ? new Date() : undefined,
          deliveredAt: status === "delivered" ? new Date() : undefined,
          updatedAt: new Date(),
        }).onConflictDoUpdate({
          target: shipments.orderId,
          set: {
            ...(carrier ? { carrier } : {}),
            ...(trackingNumber ? { trackingNumber } : {}),
            status,
            ...(status === "shipped" || status === "delivered" ? { shippedAt: new Date() } : {}),
            ...(status === "delivered" ? { deliveredAt: new Date() } : {}),
            updatedAt: new Date(),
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
