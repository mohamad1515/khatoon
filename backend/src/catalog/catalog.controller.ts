import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import {
  catalogCategoryWriteSchema,
  catalogProductWriteSchema,
  catalogProductsQuerySchema,
  catalogSubcategoryWriteSchema,
} from "@khatoon/shared";
import { CatalogService } from "./catalog.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { PermissionGuard } from "../auth/permission.guard";
import { RequirePermission } from "../auth/permission.decorator";

@ApiTags("catalog")
@Controller()
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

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
  createCategory(@Body() body: unknown) {
    return this.catalog.createCategory(catalogCategoryWriteSchema.parse(body));
  }

  @Put("admin/catalog/categories/:slug")
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @RequirePermission("categories.update")
  @ApiBearerAuth()
  updateCategory(@Param("slug") slug: string, @Body() body: unknown) {
    const input = catalogCategoryWriteSchema.parse(body);
    return this.catalog.updateCategory(slug, {
      name: input.name,
      tone: input.tone,
      symbol: input.symbol,
      sortOrder: input.sortOrder,
    });
  }

  @Delete("admin/catalog/categories/:slug")
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @RequirePermission("categories.delete")
  @ApiBearerAuth()
  deleteCategory(@Param("slug") slug: string) {
    return this.catalog.deleteCategory(slug);
  }

  @Post("admin/catalog/subcategories")
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @RequirePermission("categories.create")
  @ApiBearerAuth()
  createSubcategory(@Body() body: unknown) {
    return this.catalog.createSubcategory(catalogSubcategoryWriteSchema.parse(body));
  }

  @Put("admin/catalog/subcategories/:slug")
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @RequirePermission("categories.update")
  @ApiBearerAuth()
  updateSubcategory(@Param("slug") slug: string, @Body() body: unknown) {
    const input = catalogSubcategoryWriteSchema.parse(body);
    return this.catalog.updateSubcategory(slug, {
      categorySlug: input.categorySlug,
      name: input.name,
      sortOrder: input.sortOrder,
    });
  }

  @Delete("admin/catalog/subcategories/:slug")
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @RequirePermission("categories.delete")
  @ApiBearerAuth()
  deleteSubcategory(@Param("slug") slug: string) {
    return this.catalog.deleteSubcategory(slug);
  }

  @Post("admin/catalog/products")
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @RequirePermission("products.create")
  @ApiBearerAuth()
  createProduct(@Body() body: unknown) {
    return this.catalog.createProduct(catalogProductWriteSchema.parse(body));
  }

  @Patch("admin/catalog/products/:slug")
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @RequirePermission("products.update")
  @ApiBearerAuth()
  updateProduct(@Param("slug") slug: string, @Body() body: unknown) {
    const input = catalogProductWriteSchema.parse(body);
    return this.catalog.updateProduct(slug, {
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
  }

  @Delete("admin/catalog/products/:slug")
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @RequirePermission("products.delete")
  @ApiBearerAuth()
  deleteProduct(@Param("slug") slug: string) {
    return this.catalog.deleteProduct(slug);
  }
}
