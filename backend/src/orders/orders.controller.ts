import { Body, Controller, Delete, Get, Param, Patch, Post, Request, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { addressInputSchema, addressUpdateSchema, checkoutInputSchema, orderStatusUpdateSchema } from "@khatoon/shared";
import type { Request as ExpressRequest } from "express";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { PermissionGuard } from "../auth/permission.guard";
import { RequirePermission } from "../auth/permission.decorator";
import { AuditService } from "../audit/audit.service";
import { OrdersService } from "./orders.service";

@ApiTags("orders")
@Controller()
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class OrdersController {
  constructor(
    private readonly orders: OrdersService,
    private readonly audit: AuditService,
  ) {}

  @Get("me/addresses")
  getAddresses(@Request() request: ExpressRequest & { user: { sub: string } }) {
    return this.orders.getAddresses(request.user.sub);
  }

  @Post("me/addresses")
  createAddress(@Request() request: ExpressRequest & { user: { sub: string } }, @Body() body: unknown) {
    return this.orders.createAddress(request.user.sub, addressInputSchema.parse(body));
  }

  @Patch("me/addresses/:id")
  @ApiOperation({ summary: "Update one of the authenticated user's addresses" })
  updateAddress(@Request() request: ExpressRequest & { user: { sub: string } }, @Param("id") id: string, @Body() body: unknown) {
    return this.orders.updateAddress(request.user.sub, id, addressUpdateSchema.parse(body));
  }

  @Delete("me/addresses/:id")
  @ApiOperation({ summary: "Delete one of the authenticated user's addresses" })
  deleteAddress(@Request() request: ExpressRequest & { user: { sub: string } }, @Param("id") id: string) {
    return this.orders.deleteAddress(request.user.sub, id);
  }

  @Post("orders")
  @ApiOperation({ summary: "Create an order from the authenticated user's cart" })
  checkout(@Request() request: ExpressRequest & { user: { sub: string } }, @Body() body: unknown) {
    return this.orders.checkout(request.user.sub, checkoutInputSchema.parse(body));
  }

  @Get("me/orders")
  getOrders(@Request() request: ExpressRequest & { user: { sub: string } }) {
    return this.orders.getOrders(request.user.sub);
  }

  @Get("me/orders/:id")
  getOrder(@Request() request: ExpressRequest & { user: { sub: string } }, @Param("id") id: string) {
    return this.orders.getOrderForUser(request.user.sub, id);
  }

  @Get("admin/orders")
  @UseGuards(PermissionGuard)
  @RequirePermission("orders.read")
  getAllOrders() {
    return this.orders.getAllOrders();
  }

  @Patch("admin/orders/:id/status")
  @UseGuards(PermissionGuard)
  @RequirePermission("orders.update")
  async updateStatus(
    @Request() request: ExpressRequest & { user: { sub: string } },
    @Param("id") id: string,
    @Body() body: unknown,
  ) {
    const order = await this.orders.updateOrderStatus(id, orderStatusUpdateSchema.parse(body));
    await this.audit.record(request.user.sub, {
      action: "order.status.update",
      entityType: "order",
      entityId: order.id,
      summary: `سفارش ${order.orderNumber} به وضعیت «${order.status}» و پرداخت «${order.paymentStatus}» تغییر کرد`,
    });
    return order;
  }
}
