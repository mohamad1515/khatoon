import { Controller, Get } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { CatalogService } from "./catalog.service";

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
  getProducts() {
    return this.catalog.getProducts();
  }
}
