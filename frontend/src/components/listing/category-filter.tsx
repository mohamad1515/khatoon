import Link from "next/link";
import type { CatalogCategory } from "@/lib/products";

export function CategoryFilter({
  categories, activeCategory, activeSubcategory, extraQuery,
}: { categories: CatalogCategory[]; activeCategory?: string; activeSubcategory?: string; extraQuery: string }) {
  const suffix = (separator: "?" | "&") => (extraQuery ? `${separator}${extraQuery}` : "");
  return (
    <section className="filter-group" aria-labelledby="filter-cat">
      <h3 id="filter-cat">دسته‌بندی</h3>
      <ul className="filter-list">
        <li><Link href={`/products${suffix("?")}`} aria-current={!activeCategory ? "true" : undefined}>همهٔ محصولات</Link></li>
        {categories.map((category) => (
          <li key={category.slug}>
            <Link href={`/categories/${category.slug}${suffix("?")}`} aria-current={activeCategory === category.slug && !activeSubcategory ? "true" : undefined}>
              <span aria-hidden="true">{category.symbol}</span> {category.name}
            </Link>
            {activeCategory === category.slug && category.subcategories.length > 0 && (
              <ul className="filter-sub">
                {category.subcategories.map((sub) => (
                  <li key={sub.slug}>
                    <Link href={`/categories/${category.slug}?subcategory=${sub.slug}${suffix("&")}`} aria-current={activeSubcategory === sub.slug ? "true" : undefined}>{sub.name}</Link>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
