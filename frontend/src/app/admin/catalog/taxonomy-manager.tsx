"use client";

import { useState, type FormEvent } from "react";
import {
  catalogCategoryWriteSchema,
  catalogSubcategoryWriteSchema,
  type CatalogCategory,
} from "@khatoon/shared";
import { z } from "zod";
import { apiRequest } from "@/lib/api";
import { PageState } from "@/components/page-state";

const mutationResultSchema = z.object({ slug: z.string() });
type Subcategory = CatalogCategory["subcategories"][number] & { categorySlug: string };

export function TaxonomyManager({
  categories,
  refreshCategories,
}: {
  categories: CatalogCategory[];
  refreshCategories: () => Promise<void>;
}) {
  const [editingCategory, setEditingCategory] = useState<CatalogCategory | null>(null);
  const [editingSubcategory, setEditingSubcategory] = useState<Subcategory | null>(null);
  const [categoryBusy, setCategoryBusy] = useState(false);
  const [subcategoryBusy, setSubcategoryBusy] = useState(false);
  const [deletingSlug, setDeletingSlug] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function saveCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setError("");
    setNotice("");

    let input: z.infer<typeof catalogCategoryWriteSchema>;
    try {
      input = catalogCategoryWriteSchema.parse({
        slug: String(data.get("slug") ?? "").trim(),
        name: String(data.get("name") ?? "").trim(),
        tone: String(data.get("tone") ?? "").trim(),
        symbol: String(data.get("symbol") ?? "").trim(),
        sortOrder: Number(data.get("sortOrder")),
      });
    } catch (cause) {
      setError(cause instanceof z.ZodError
        ? cause.issues.map((issue) => issue.message).join("، ")
        : "اطلاعات دسته‌بندی معتبر نیست.");
      return;
    }

    setCategoryBusy(true);
    try {
      const path = editingCategory
        ? `/admin/catalog/categories/${encodeURIComponent(editingCategory.slug)}`
        : "/admin/catalog/categories";
      await apiRequest(path, editingCategory ? "PUT" : "POST", mutationResultSchema, input);
      setEditingCategory(null);
      form.reset();
      setNotice("دسته‌بندی ذخیره شد.");
      try {
        await refreshCategories();
      } catch {
        setError("دسته‌بندی ذخیره شد، اما تازه‌سازی فهرست ناموفق بود. صفحه را دوباره بارگذاری کنید.");
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "ذخیرهٔ دسته‌بندی ناموفق بود.");
    } finally {
      setCategoryBusy(false);
    }
  }

  async function saveSubcategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setError("");
    setNotice("");

    let input: z.infer<typeof catalogSubcategoryWriteSchema>;
    try {
      input = catalogSubcategoryWriteSchema.parse({
        slug: String(data.get("slug") ?? "").trim(),
        categorySlug: String(data.get("categorySlug") ?? ""),
        name: String(data.get("name") ?? "").trim(),
        sortOrder: Number(data.get("sortOrder")),
      });
    } catch (cause) {
      setError(cause instanceof z.ZodError
        ? cause.issues.map((issue) => issue.message).join("، ")
        : "اطلاعات زیر‌دسته معتبر نیست.");
      return;
    }

    setSubcategoryBusy(true);
    try {
      const path = editingSubcategory
        ? `/admin/catalog/subcategories/${encodeURIComponent(editingSubcategory.slug)}`
        : "/admin/catalog/subcategories";
      await apiRequest(path, editingSubcategory ? "PUT" : "POST", mutationResultSchema, input);
      setEditingSubcategory(null);
      form.reset();
      setNotice("زیر‌دسته ذخیره شد.");
      try {
        await refreshCategories();
      } catch {
        setError("زیر‌دسته ذخیره شد، اما تازه‌سازی فهرست ناموفق بود. صفحه را دوباره بارگذاری کنید.");
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "ذخیرهٔ زیر‌دسته ناموفق بود.");
    } finally {
      setSubcategoryBusy(false);
    }
  }

  async function deleteTaxonomyItem(kind: "categories" | "subcategories", slug: string, label: string) {
    if (!window.confirm(`«${label}» حذف شود؟ اگر محصولی به آن وابسته باشد، حذف انجام نمی‌شود.`)) return;
    setDeletingSlug(slug);
    setError("");
    setNotice("");
    try {
      await apiRequest(`/admin/catalog/${kind}/${encodeURIComponent(slug)}`, "DELETE", z.object({ success: z.boolean() }));
      setNotice(kind === "categories" ? "دسته‌بندی حذف شد." : "زیر‌دسته حذف شد.");
      try {
        await refreshCategories();
      } catch {
        setError("حذف انجام شد، اما تازه‌سازی فهرست ناموفق بود. صفحه را دوباره بارگذاری کنید.");
      }
      if (editingCategory?.slug === slug) setEditingCategory(null);
      if (editingSubcategory?.slug === slug) setEditingSubcategory(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "حذف مورد ناموفق بود.");
    } finally {
      setDeletingSlug("");
    }
  }

  return (
    <section className="admin-panel">
      <h2>مدیریت دسته‌بندی‌ها</h2>
      {(error || notice) && (
        <p className={error ? "form-error" : "admin-notice"} role={error ? "alert" : "status"}>
          {error || notice}
        </p>
      )}

      <div className="admin-taxonomy-forms">
        <form className="admin-product-form" key={editingCategory?.slug ?? "new-category"} onSubmit={saveCategory}>
          <h3 className="admin-field-wide">{editingCategory ? "ویرایش دسته‌بندی" : "افزودن دسته‌بندی"}</h3>
          <label>
            شناسه (slug)
            <input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={120} defaultValue={editingCategory?.slug ?? ""} readOnly={Boolean(editingCategory)} />
          </label>
          <label>
            نام
            <input name="name" required maxLength={120} defaultValue={editingCategory?.name ?? ""} />
          </label>
          <label>
            رنگ
            <input name="tone" type="color" required defaultValue={editingCategory?.tone ?? "#536b43"} />
          </label>
          <label>
            نماد
            <input name="symbol" required maxLength={16} defaultValue={editingCategory?.symbol ?? ""} />
          </label>
          <label>
            ترتیب نمایش
            <input name="sortOrder" type="number" min={0} step={1} required defaultValue={editingCategory?.sortOrder ?? categories.length} />
          </label>
          <div className="admin-form-actions admin-field-wide">
            <button className="primary" type="submit" disabled={categoryBusy}>
              {categoryBusy ? "در حال ذخیره…" : editingCategory ? "ذخیرهٔ دسته" : "افزودن دسته"}
            </button>
            {editingCategory && <button className="admin-secondary" type="button" disabled={categoryBusy} onClick={() => setEditingCategory(null)}>انصراف</button>}
          </div>
        </form>

        <form className="admin-product-form" key={editingSubcategory?.slug ?? "new-subcategory"} onSubmit={saveSubcategory}>
          <h3 className="admin-field-wide">{editingSubcategory ? "ویرایش زیر‌دسته" : "افزودن زیر‌دسته"}</h3>
          <label>
            شناسه (slug)
            <input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={120} defaultValue={editingSubcategory?.slug ?? ""} readOnly={Boolean(editingSubcategory)} />
          </label>
          <label>
            نام
            <input name="name" required maxLength={120} defaultValue={editingSubcategory?.name ?? ""} />
          </label>
          <label>
            دستهٔ اصلی
            <select name="categorySlug" required defaultValue={editingSubcategory?.categorySlug ?? ""}>
              <option value="" disabled>انتخاب کنید</option>
              {categories.map((category) => <option key={category.slug} value={category.slug}>{category.name}</option>)}
            </select>
          </label>
          <label>
            ترتیب نمایش
            <input name="sortOrder" type="number" min={0} step={1} required defaultValue={editingSubcategory?.sortOrder ?? 0} />
          </label>
          <div className="admin-form-actions admin-field-wide">
            <button className="primary" type="submit" disabled={subcategoryBusy || categories.length === 0}>
              {subcategoryBusy ? "در حال ذخیره…" : editingSubcategory ? "ذخیرهٔ زیر‌دسته" : "افزودن زیر‌دسته"}
            </button>
            {editingSubcategory && <button className="admin-secondary" type="button" disabled={subcategoryBusy} onClick={() => setEditingSubcategory(null)}>انصراف</button>}
          </div>
        </form>
      </div>

      {categories.length === 0 ? (
        <PageState kind="empty" title="هنوز دسته‌بندی‌ای ثبت نشده" description="برای ساخت زیر‌دسته، ابتدا یک دسته‌بندی اضافه کن." />
      ) : (
        <div className="admin-taxonomy-list">
          {categories.map((category) => (
            <article key={category.slug}>
              <div className="admin-taxonomy-head">
                <span className="admin-category-swatch" style={{ backgroundColor: category.tone }} aria-hidden="true" />
                <div>
                  <strong>{category.name}</strong>
                  <small>{category.slug}</small>
                </div>
                <div className="admin-row-actions">
                  <button className="admin-secondary" type="button" disabled={deletingSlug !== "" || categoryBusy || subcategoryBusy} onClick={() => setEditingCategory(category)}>ویرایش</button>
                  <button className="admin-danger" type="button" aria-busy={deletingSlug === category.slug} disabled={deletingSlug !== "" || categoryBusy || subcategoryBusy} onClick={() => deleteTaxonomyItem("categories", category.slug, category.name)}>
                    {deletingSlug === category.slug ? "در حال حذف…" : "حذف"}
                  </button>
                </div>
              </div>
              {category.subcategories.length > 0 ? (
                <ul>
                  {category.subcategories.map((subcategory) => (
                    <li key={subcategory.slug}>
                      <span>{subcategory.name} <small>{subcategory.slug}</small></span>
                      <div className="admin-row-actions">
                        <button className="admin-secondary" type="button" disabled={deletingSlug !== "" || categoryBusy || subcategoryBusy} onClick={() => setEditingSubcategory(subcategory)}>ویرایش</button>
                        <button className="admin-danger" type="button" aria-busy={deletingSlug === subcategory.slug} disabled={deletingSlug !== "" || categoryBusy || subcategoryBusy} onClick={() => deleteTaxonomyItem("subcategories", subcategory.slug, subcategory.name)}>
                          {deletingSlug === subcategory.slug ? "در حال حذف…" : "حذف"}
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : <p>این دسته هنوز زیر‌دسته‌ای ندارد.</p>}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
