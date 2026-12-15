import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { and, asc, count, desc, eq, ilike, or, sql } from "drizzle-orm";
import type {
  CatalogCategoryWrite,
  CatalogProductWrite,
  CatalogProductsQuery,
  CatalogSubcategoryWrite,
} from "@khatoon/shared";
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

  getProducts(query: CatalogProductsQuery = { sort: "featured", page: 1, pageSize: 24 }) {
    const filters = [eq(catalogProducts.isPublished, true)];
    if (query.categorySlug) filters.push(eq(catalogCategories.slug, query.categorySlug));
    if (query.subcategorySlug) filters.push(eq(catalogSubcategories.slug, query.subcategorySlug));
    if (query.q) {
      const search = `%${query.q}%`;
      filters.push(or(
        ilike(catalogProducts.name, search),
        ilike(catalogProducts.description, search),
        ilike(catalogSubcategories.name, search),
        ilike(catalogCategories.name, search),
      )!);
    }

    const offset = (query.page - 1) * query.pageSize;
    const orderBy = query.sort === "name"
      ? [asc(catalogProducts.name)]
      : query.sort === "price-asc"
        ? [asc(catalogProducts.priceToman)]
        : query.sort === "price-desc"
          ? [desc(catalogProducts.priceToman)]
          : [
              asc(catalogCategories.sortOrder),
              asc(catalogSubcategories.sortOrder),
              asc(catalogProducts.sortOrder),
            ];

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
        ingredients: catalogProducts.ingredients,
        allergens: catalogProducts.allergens,
        storageInstructions: catalogProducts.storageInstructions,
        usageInstructions: catalogProducts.usageInstructions,
        shelfLife: catalogProducts.shelfLife,
      })
      .from(catalogProducts)
      .innerJoin(catalogSubcategories, eq(catalogProducts.subcategorySlug, catalogSubcategories.slug))
      .innerJoin(catalogCategories, eq(catalogSubcategories.categorySlug, catalogCategories.slug))
      .where(and(...filters))
      .orderBy(...orderBy)
      .limit(query.pageSize)
      .offset(offset);
  }

  async getProductsCount(query: CatalogProductsQuery = { sort: "featured", page: 1, pageSize: 24 }) {
    const filters = [eq(catalogProducts.isPublished, true)];
    if (query.categorySlug) filters.push(eq(catalogCategories.slug, query.categorySlug));
    if (query.subcategorySlug) filters.push(eq(catalogSubcategories.slug, query.subcategorySlug));
    if (query.q) {
      const search = `%${query.q}%`;
      filters.push(or(
        ilike(catalogProducts.name, search),
        ilike(catalogProducts.description, search),
        ilike(catalogSubcategories.name, search),
        ilike(catalogCategories.name, search),
      )!);
    }

    const [result] = await this.db
      .select({ count: count() })
      .from(catalogProducts)
      .innerJoin(catalogSubcategories, eq(catalogProducts.subcategorySlug, catalogSubcategories.slug))
      .innerJoin(catalogCategories, eq(catalogSubcategories.categorySlug, catalogCategories.slug))
      .where(and(...filters));
    return result.count;
  }

  getAdminProducts(query: CatalogProductsQuery = { sort: "featured", page: 1, pageSize: 100 }) {
    const filters = [sql`true`];
    if (query.categorySlug) filters.push(eq(catalogCategories.slug, query.categorySlug));
    if (query.subcategorySlug) filters.push(eq(catalogSubcategories.slug, query.subcategorySlug));
    if (query.q) {
      const search = `%${query.q}%`;
      filters.push(or(
        ilike(catalogProducts.name, search),
        ilike(catalogProducts.description, search),
        ilike(catalogSubcategories.name, search),
        ilike(catalogCategories.name, search),
      )!);
    }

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
        ingredients: catalogProducts.ingredients,
        allergens: catalogProducts.allergens,
        storageInstructions: catalogProducts.storageInstructions,
        usageInstructions: catalogProducts.usageInstructions,
        shelfLife: catalogProducts.shelfLife,
        isPublished: catalogProducts.isPublished,
        sortOrder: catalogProducts.sortOrder,
      })
      .from(catalogProducts)
      .innerJoin(catalogSubcategories, eq(catalogProducts.subcategorySlug, catalogSubcategories.slug))
      .innerJoin(catalogCategories, eq(catalogSubcategories.categorySlug, catalogCategories.slug))
      .where(and(...filters))
      .orderBy(asc(catalogCategories.sortOrder), asc(catalogSubcategories.sortOrder), asc(catalogProducts.sortOrder))
      .limit(query.pageSize)
      .offset((query.page - 1) * query.pageSize);
  }

  async getProduct(slug: string) {
    const [product] = await this.db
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
        ingredients: catalogProducts.ingredients,
        allergens: catalogProducts.allergens,
        storageInstructions: catalogProducts.storageInstructions,
        usageInstructions: catalogProducts.usageInstructions,
        shelfLife: catalogProducts.shelfLife,
      })
      .from(catalogProducts)
      .innerJoin(catalogSubcategories, eq(catalogProducts.subcategorySlug, catalogSubcategories.slug))
      .innerJoin(catalogCategories, eq(catalogSubcategories.categorySlug, catalogCategories.slug))
      .where(and(eq(catalogProducts.slug, slug), eq(catalogProducts.isPublished, true)));
    if (!product) throw new NotFoundException("Product not found");
    return product;
  }

  async createCategory(input: CatalogCategoryWrite) {
    const [category] = await this.db.insert(catalogCategories).values(input).returning();
    return category;
  }

  async updateCategory(slug: string, input: Omit<CatalogCategoryWrite, "slug">) {
    const [category] = await this.db.update(catalogCategories).set(input).where(eq(catalogCategories.slug, slug)).returning();
    if (!category) throw new NotFoundException("Category not found");
    return category;
  }

  async deleteCategory(slug: string) {
    const [category] = await this.db.delete(catalogCategories).where(eq(catalogCategories.slug, slug)).returning({ slug: catalogCategories.slug });
    if (!category) throw new NotFoundException("Category not found");
    return { success: true };
  }

  async createSubcategory(input: CatalogSubcategoryWrite) {
    const [subcategory] = await this.db.insert(catalogSubcategories).values(input).returning();
    return subcategory;
  }

  async updateSubcategory(slug: string, input: Omit<CatalogSubcategoryWrite, "slug">) {
    const [subcategory] = await this.db.update(catalogSubcategories).set(input).where(eq(catalogSubcategories.slug, slug)).returning();
    if (!subcategory) throw new NotFoundException("Subcategory not found");
    return subcategory;
  }

  async deleteSubcategory(slug: string) {
    const [subcategory] = await this.db.delete(catalogSubcategories).where(eq(catalogSubcategories.slug, slug)).returning({ slug: catalogSubcategories.slug });
    if (!subcategory) throw new NotFoundException("Subcategory not found");
    return { success: true };
  }

  async createProduct(input: CatalogProductWrite) {
    const [product] = await this.db.insert(catalogProducts).values(input).returning();
    return product;
  }

  async updateProduct(slug: string, input: Omit<CatalogProductWrite, "slug">) {
    const [product] = await this.db.update(catalogProducts).set(input).where(eq(catalogProducts.slug, slug)).returning();
    if (!product) throw new NotFoundException("Product not found");
    return product;
  }

  async deleteProduct(slug: string) {
    const [product] = await this.db.delete(catalogProducts).where(eq(catalogProducts.slug, slug)).returning({ slug: catalogProducts.slug });
    if (!product) throw new NotFoundException("Product not found");
    return { success: true };
  }
}
