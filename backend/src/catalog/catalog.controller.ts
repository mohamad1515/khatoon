import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query, Request, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import {
  catalogCategoryWriteSchema,
  catalogProductWriteSchema,
  catalogProductsQuerySchema,
  catalogSubcategoryWriteSchema,
} from "@khatoon/shared";
import type { Request as ExpressRequest } from "express";
import { CatalogService } from "./catalog.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { PermissionGuard } from "../auth/permission.guard";
import { RequirePermission } from "../auth/permission.decorator";
import { AuditService } from "../audit/audit.service";

type AdminRequest = ExpressRequest & { user: { sub: string } };

@ApiTags("catalog")
@Controller()
export class CatalogController {
  constructor(
    private readonly catalog: CatalogService,
    private readonly audit: AuditService,
  ) {}

  @Get("categories")
  @ApiOperation({ summary: "List catalog categories and subcategories" })
  getCategories() {
    return this.catalog.getCategories();
  }

  @Get("products")
  @ApiOperation({ summary: "List published catalog products" })
  getProducts(@Query() query: unknown) {
    return this.catalog.getProducts(catalogProductsQuerySchema.parse(query));
  }

  @Get("products/count")
  @ApiOperation({ summary: "Count published catalog products" })
  getProductsCount(@Query() query: unknown) {
    return this.catalog.getProductsCount(catalogProductsQuerySchema.parse(query));
  }

  @Get("admin/catalog/products")
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @RequirePermission("products.read")
  @ApiBearerAuth()
  @ApiOperation({ summary: "List all catalog products for administration" })
  getAdminProducts(@Query() query: unknown) {
    return this.catalog.getAdminProducts(catalogProductsQuerySchema.parse(query));
  }

  @Get("products/:slug")
  @ApiOperation({ summary: "Get a published catalog product" })
  getProduct(@Param("slug") slug: string) {
    return this.catalog.getProduct(slug);
  }

  @Post("admin/catalog/categories")
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @RequirePermission("categories.create")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Create a catalog category" })
  async createCategory(@Request() request: AdminRequest, @Body() body: unknown) {
    const category = await this.catalog.createCategory(catalogCategoryWriteSchema.parse(body));
    await this.audit.record(request.user.sub, {
      action: "category.create",
      entityType: "category",
      entityId: category.slug,
      summary: `دستهٔ «${category.name}» (${category.slug}) ایجاد شد`,
    });
    return category;
  }

  @Put("admin/catalog/categories/:slug")
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @RequirePermission("categories.update")
  @ApiBearerAuth()
  async updateCategory(@Request() request: AdminRequest, @Param("slug") slug: string, @Body() body: unknown) {
    const input = catalogCategoryWriteSchema.parse(body);
    const category = await this.catalog.updateCategory(slug, {
      name: input.name,
      tone: input.tone,
      symbol: input.symbol,
      sortOrder: input.sortOrder,
    });
    await this.audit.record(request.user.sub, {
      action: "category.update",
      entityType: "category",
      entityId: category.slug,
      summary: `دستهٔ «${category.name}» (${category.slug}) به‌روزرسانی شد`,
    });
    return category;
  }

  @Delete("admin/catalog/categories/:slug")
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @RequirePermission("categories.delete")
  @ApiBearerAuth()
  async deleteCategory(@Request() request: AdminRequest, @Param("slug") slug: string) {
    const result = await this.catalog.deleteCategory(slug);
    await this.audit.record(request.user.sub, {
      action: "category.delete",
      entityType: "category",
      entityId: slug,
      summary: `دستهٔ «${slug}» حذف شد`,
    });
    return result;
  }

  @Post("admin/catalog/subcategories")
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @RequirePermission("categories.create")
  @ApiBearerAuth()
  async createSubcategory(@Request() request: AdminRequest, @Body() body: unknown) {
    const subcategory = await this.catalog.createSubcategory(catalogSubcategoryWriteSchema.parse(body));
    await this.audit.record(request.user.sub, {
      action: "subcategory.create",
      entityType: "subcategory",
      entityId: subcategory.slug,
      summary: `زیردستهٔ «${subcategory.name}» (${subcategory.slug}) ایجاد شد`,
    });
    return subcategory;
  }

  @Put("admin/catalog/subcategories/:slug")
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @RequirePermission("categories.update")
  @ApiBearerAuth()
  async updateSubcategory(@Request() request: AdminRequest, @Param("slug") slug: string, @Body() body: unknown) {
    const input = catalogSubcategoryWriteSchema.parse(body);
    const subcategory = await this.catalog.updateSubcategory(slug, {
      categorySlug: input.categorySlug,
      name: input.name,
      sortOrder: input.sortOrder,
    });
    await this.audit.record(request.user.sub, {
      action: "subcategory.update",
      entityType: "subcategory",
      entityId: subcategory.slug,
      summary: `زیردستهٔ «${subcategory.name}» (${subcategory.slug}) به‌روزرسانی شد`,
    });
    return subcategory;
  }

  @Delete("admin/catalog/subcategories/:slug")
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @RequirePermission("categories.delete")
  @ApiBearerAuth()
  async deleteSubcategory(@Request() request: AdminRequest, @Param("slug") slug: string) {
    const result = await this.catalog.deleteSubcategory(slug);
    await this.audit.record(request.user.sub, {
      action: "subcategory.delete",
      entityType: "subcategory",
      entityId: slug,
      summary: `زیردستهٔ «${slug}» حذف شد`,
    });
    return result;
  }

  @Post("admin/catalog/products")
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @RequirePermission("products.create")
  @ApiBearerAuth()
  async createProduct(@Request() request: AdminRequest, @Body() body: unknown) {
    const product = await this.catalog.createProduct(catalogProductWriteSchema.parse(body));
    await this.audit.record(request.user.sub, {
      action: "product.create",
      entityType: "product",
      entityId: product.slug,
      summary: `محصول «${product.name}» (${product.slug}) ایجاد شد`,
    });
    return product;
  }

  @Patch("admin/catalog/products/:slug")
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @RequirePermission("products.update")
  @ApiBearerAuth()
  async updateProduct(@Request() request: AdminRequest, @Param("slug") slug: string, @Body() body: unknown) {
    const input = catalogProductWriteSchema.parse(body);
    const product = await this.catalog.updateProduct(slug, {
      name: input.name,
      subcategorySlug: input.subcategorySlug,
      priceToman: input.priceToman,
      weight: input.weight,
      description: input.description,
      imageUrl: input.imageUrl,
      ingredients: input.ingredients,
      allergens: input.allergens,
      storageInstructions: input.storageInstructions,
      usageInstructions: input.usageInstructions,
      shelfLife: input.shelfLife,
      isPublished: input.isPublished,
      sortOrder: input.sortOrder,
    });
    await this.audit.record(request.user.sub, {
      action: "product.update",
      entityType: "product",
      entityId: product.slug,
      summary: `محصول «${product.name}» (${product.slug}) به‌روزرسانی شد`,
    });
    return product;
  }

  @Delete("admin/catalog/products/:slug")
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @RequirePermission("products.delete")
  @ApiBearerAuth()
  async deleteProduct(@Request() request: AdminRequest, @Param("slug") slug: string) {
    const result = await this.catalog.deleteProduct(slug);
    await this.audit.record(request.user.sub, {
      action: "product.delete",
      entityType: "product",
      entityId: slug,
      summary: `محصول «${slug}» حذف شد`,
    });
    return result;
  }
}
