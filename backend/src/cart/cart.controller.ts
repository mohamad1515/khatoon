import { Body, Controller, Delete, Get, Param, Post, Request, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { cartItemInputSchema } from "@khatoon/shared";
import type { Request as ExpressRequest } from "express";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { CartService } from "./cart.service";

@ApiTags("cart")
@Controller()
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CartController {
  constructor(private readonly cart: CartService) {}

  @Get("cart")
  @ApiOperation({ summary: "Get the authenticated user's persistent cart" })
  getCart(@Request() request: ExpressRequest & { user: { sub: string } }) {
    return this.cart.getCartItems(request.user.sub);
  }

  @Post("cart/items")
  @ApiOperation({ summary: "Set a cart item's quantity" })
  setItem(@Request() request: ExpressRequest & { user: { sub: string } }, @Body() body: unknown) {
    return this.cart.setCartItem(request.user.sub, cartItemInputSchema.parse(body));
  }

  @Delete("cart/items/:slug")
  @ApiOperation({ summary: "Remove a cart item" })
  removeItem(@Request() request: ExpressRequest & { user: { sub: string } }, @Param("slug") slug: string) {
    return this.cart.removeCartItem(request.user.sub, slug);
  }

  @Get("me/wishlist")
  @ApiOperation({ summary: "Get the authenticated user's wishlist" })
  getWishlist(@Request() request: ExpressRequest & { user: { sub: string } }) {
    return this.cart.getWishlist(request.user.sub);
  }

  @Post("me/wishlist/:slug")
  @ApiOperation({ summary: "Add a product to the authenticated user's wishlist" })
  addWishlist(@Request() request: ExpressRequest & { user: { sub: string } }, @Param("slug") slug: string) {
    return this.cart.addWishlistItem(request.user.sub, slug);
  }

  @Delete("me/wishlist/:slug")
  @ApiOperation({ summary: "Remove a product from the authenticated user's wishlist" })
  removeWishlist(@Request() request: ExpressRequest & { user: { sub: string } }, @Param("slug") slug: string) {
    return this.cart.removeWishlistItem(request.user.sub, slug);
  }
}
