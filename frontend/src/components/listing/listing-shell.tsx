import type { ReactNode } from "react";
import Link from "next/link";
import type { CatalogCategory } from "@/lib/products";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Icon } from "@/components/icons";
import { CategoryFilter } from "./category-filter";
import { FilterDrawer } from "./filter-drawer";
import { SortSelect } from "./sort-select";

export type ListingShellProps = {
  breadcrumb: { label: string; href?: string }[];
  eyebrow: string;
  title: string;
  description?: string;
  countText: string;
  categories: CatalogCategory[];
  basePath: string;
  q: string;
  sort: string;
  activeCategory?: string;
  activeSubcategory?: string;
  children: ReactNode;
};

export function ListingShell({
  breadcrumb, eyebrow, title, description, countText, categories, basePath, q, sort, activeCategory, activeSubcategory, children,
}: ListingShellProps) {
  const extra = new URLSearchParams();
  if (q) extra.set("q", q);
  if (sort !== "featured") extra.set("sort", sort);
  const hiddenForSort: Record<string, string> = {};
  if (q) hiddenForSort.q = q;
  if (activeSubcategory) hiddenForSort.subcategory = activeSubcategory;
  const hiddenForSearch: Record<string, string> = {};
  if (sort !== "featured") hiddenForSearch.sort = sort;
  if (activeSubcategory) hiddenForSearch.subcategory = activeSubcategory;
  const activeCount = (q ? 1 : 0) + (activeCategory ? 1 : 0) + (activeSubcategory ? 1 : 0);
  const clearHref = activeCategory ? `/categories/${activeCategory}` : "/products";

  return (
    <div className="page container">
      <Breadcrumb items={breadcrumb} />
      <header className="listing-hero">
        <div>
          <span className="eyebrow">{eyebrow}</span>
          <h1>{title}</h1>
          {description && <p className="muted">{description}</p>}
        </div>
      </header>

      <div className="listing-layout">
        <aside className="listing-aside">
          <FilterDrawer activeCount={activeCount}>
            <form method="get" action={basePath} role="search" className="filter-search">
              {Object.entries(hiddenForSearch).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
              <label htmlFor="filter-q" className="visually-hidden">جستجو در این فهرست</label>
              <Icon name="search" size={18} />
              <input id="filter-q" name="q" type="search" defaultValue={q} maxLength={160} placeholder="نام یا ویژگی محصول" />
            </form>
            <CategoryFilter categories={categories} activeCategory={activeCategory} activeSubcategory={activeSubcategory} extraQuery={extra.toString()} />
            {activeCount > 0 && <Link className="btn btn--ghost btn--sm" href={clearHref}>پاک‌کردن فیلترها</Link>}
          </FilterDrawer>
        </aside>

        <section className="listing-main" aria-label="فهرست محصولات">
          <div className="listing-toolbar">
            <p className="muted" role="status">{countText}</p>
            <SortSelect sort={sort} hidden={hiddenForSort} />
          </div>
          {q && (
            <p className="active-filter">
              <span className="badge">جستجو: {q}</span>
              <Link href={activeCategory ? `/categories/${activeCategory}${activeSubcategory ? `?subcategory=${activeSubcategory}` : ""}` : "/products"} className="link-arrow">پاک‌کردن جستجو</Link>
            </p>
          )}
          {children}
        </section>
      </div>
    </div>
  );
}
