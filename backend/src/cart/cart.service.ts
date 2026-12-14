import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { and, eq } from "drizzle-orm";
import type { CartItemInput } from "@khatoon/shared";
import { DATABASE } from "../db/database.module";
import type { AppDatabase } from "../db/database";
import { catalogProducts } from "../catalog/catalog.schema";
import { cartItems, carts, wishlists } from "./cart.schema";

@Injectable()
export class CartService {
  constructor(@Inject(DATABASE) private readonly db: AppDatabase) {}

  private async getCart(userId: string) {
    const [existing] = await this.db.select().from(carts).where(eq(carts.userId, userId)).limit(1);
    if (existing) return existing;
    const [created] = await this.db.insert(carts).values({ userId }).returning();
    return created;
  }

  async getCartItems(userId: string) {
    const cart = await this.getCart(userId);
    return this.db
      .select({
        productSlug: cartItems.productSlug,
        quantity: cartItems.quantity,
        name: catalogProducts.name,
        priceToman: catalogProducts.priceToman,
        weight: catalogProducts.weight,
        imageUrl: catalogProducts.imageUrl,
      })
      .from(cartItems)
      .innerJoin(catalogProducts, eq(cartItems.productSlug, catalogProducts.slug))
      .where(eq(cartItems.cartId, cart.id));
  }

  async setCartItem(userId: string, input: CartItemInput) {
    const [product] = await this.db
      .select({ slug: catalogProducts.slug, priceToman: catalogProducts.priceToman, isPublished: catalogProducts.isPublished })
      .from(catalogProducts)
      .where(eq(catalogProducts.slug, input.productSlug))
      .limit(1);
    if (!product || !product.isPublished) throw new NotFoundException("محصول یافت نشد");
    if (product.priceToman === null) throw new BadRequestException("قیمت این محصول هنوز ثبت نشده است");

    const cart = await this.getCart(userId);
    await this.db.insert(cartItems).values({
      cartId: cart.id,
      productSlug: product.slug,
      quantity: input.quantity,
    }).onConflictDoUpdate({
      target: [cartItems.cartId, cartItems.productSlug],
      set: { quantity: input.quantity, updatedAt: new Date() },
    });
    await this.db.update(carts).set({ updatedAt: new Date() }).where(eq(carts.id, cart.id));
    return this.getCartItems(userId);
  }

  async removeCartItem(userId: string, productSlug: string) {
    const cart = await this.getCart(userId);
    await this.db.delete(cartItems).where(and(eq(cartItems.cartId, cart.id), eq(cartItems.productSlug, productSlug)));
    return this.getCartItems(userId);
  }

  async getWishlist(userId: string) {
    return this.db
      .select({
        productSlug: wishlists.productSlug,
        name: catalogProducts.name,
        priceToman: catalogProducts.priceToman,
        weight: catalogProducts.weight,
        imageUrl: catalogProducts.imageUrl,
      })
      .from(wishlists)
      .innerJoin(catalogProducts, eq(wishlists.productSlug, catalogProducts.slug))
      .where(eq(wishlists.userId, userId));
  }

  async addWishlistItem(userId: string, productSlug: string) {
    const [product] = await this.db
      .select({ slug: catalogProducts.slug, isPublished: catalogProducts.isPublished })
      .from(catalogProducts)
      .where(eq(catalogProducts.slug, productSlug))
      .limit(1);
    if (!product || !product.isPublished) throw new NotFoundException("محصول یافت نشد");
    await this.db.insert(wishlists).values({ userId, productSlug: product.slug }).onConflictDoNothing();
    return this.getWishlist(userId);
  }

  async removeWishlistItem(userId: string, productSlug: string) {
    await this.db.delete(wishlists).where(and(eq(wishlists.userId, userId), eq(wishlists.productSlug, productSlug)));
    return this.getWishlist(userId);
  }
}
