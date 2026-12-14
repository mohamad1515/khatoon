import { Inject, Injectable } from "@nestjs/common";
import { asc, eq } from "drizzle-orm";
import { DATABASE } from "../db/database.module";
import type { AppDatabase } from "../db/database";
import { catalogCategories, catalogProducts, catalogSubcategories } from "./catalog.schema";

@Injectable()
export class CatalogService {
  constructor(@Inject(DATABASE) private readonly db: AppDatabase) {}

  async getCategories() {
    const [categories, subcategories] = await Promise.all([
      this.db.select().from(catalogCategories).orderBy(asc(catalogCategories.sortOrder)),
      this.db.select().from(catalogSubcategories).orderBy(asc(catalogSubcategories.sortOrder)),
    ]);

    return categories.map((category) => ({
      ...category,
      subcategories: subcategories.filter((subcategory) => subcategory.categorySlug === category.slug),
    }));
  }

  getProducts() {
    return this.db
      .select({
        slug: catalogProducts.slug,
        name: catalogProducts.name,
        categorySlug: catalogCategories.slug,
        categoryName: catalogCategories.name,
        subcategorySlug: catalogSubcategories.slug,
        subcategoryName: catalogSubcategories.name,
        tone: catalogCategories.tone,
        symbol: catalogCategories.symbol,
        priceToman: catalogProducts.priceToman,
        weight: catalogProducts.weight,
        description: catalogProducts.description,
        imageUrl: catalogProducts.imageUrl,
      })
      .from(catalogProducts)
      .innerJoin(catalogSubcategories, eq(catalogProducts.subcategorySlug, catalogSubcategories.slug))
      .innerJoin(catalogCategories, eq(catalogSubcategories.categorySlug, catalogCategories.slug))
      .where(eq(catalogProducts.isPublished, true))
      .orderBy(asc(catalogCategories.sortOrder), asc(catalogSubcategories.sortOrder), asc(catalogProducts.sortOrder));
  }
}
