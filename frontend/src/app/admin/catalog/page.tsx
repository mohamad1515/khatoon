"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { catalogProductSchema, catalogProductWriteSchema } from "@khatoon/shared";
import { z } from "zod";
import { apiGet, apiRequest } from "@/lib/api";
import { categoriesSchema } from "@/lib/products";
import { PageState } from "@/components/page-state";
import { TaxonomyManager } from "./taxonomy-manager";

const adminProductSchema = catalogProductSchema.extend({
  isPublished: z.boolean(),
  sortOrder: z.number().int(),
});
const adminProductsSchema = z.array(adminProductSchema);
const mutationResultSchema = z.object({ slug: z.string() });

type AdminProduct = z.infer<typeof adminProductSchema>;
type Category = z.infer<typeof categoriesSchema>[number];

function getCatalogLoadError(cause: unknown): string {
  if (!(cause instanceof Error)) {
    return "دریافت کاتالوگ ناموفق بود؛ دسترسی مدیریتی و اتصال API را بررسی کنید.";
  }
  if (cause.message.includes("(401)")) return "برای مدیریت کاتالوگ باید وارد حساب مدیر شوید.";
  if (cause.message.includes("(403)")) return "حساب شما مجوز مشاهدهٔ کاتالوگ مدیریتی را ندارد.";
  return cause.message;
}

function fetchCatalogData() {
  return Promise.all([
    apiGet("/categories", categoriesSchema),
    apiGet("/admin/catalog/products?page=1&pageSize=100", adminProductsSchema),
  ]);
}

export default function AdminCatalogPage() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingSlug, setDeletingSlug] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function loadCatalog() {
    setLoading(true);
    setError("");
    setLoadFailed(false);
    setAccessDenied(false);
    fetchCatalogData().then(([nextCategories, nextProducts]) => {
      setError("");
      setLoadFailed(false);
      setAccessDenied(false);
      setCategories(nextCategories);
      setProducts(nextProducts);
    }).catch((cause: unknown) => {
      setError(getCatalogLoadError(cause));
      setLoadFailed(true);
      if (cause instanceof Error && (cause.message.includes("(401)") || cause.message.includes("(403)"))) {
        setAccessDenied(true);
      }
    }).finally(() => {
      setLoading(false);
    });
  }

  useEffect(() => {
    let active = true;
    fetchCatalogData().then(([nextCategories, nextProducts]) => {
      if (!active) return;
      setCategories(nextCategories);
      setProducts(nextProducts);
      setLoadFailed(false);
    }).catch((cause: unknown) => {
      if (!active) return;
      setError(getCatalogLoadError(cause));
      setLoadFailed(true);
      if (cause instanceof Error && (cause.message.includes("(401)") || cause.message.includes("(403)"))) {
        setAccessDenied(true);
      }
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const visibleProducts = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    if (!term) return products;
    return products.filter((product) =>
      product.name.toLocaleLowerCase().includes(term) || product.slug.includes(term),
    );
  }, [products, search]);

  async function refreshCategories() {
    setCategories(await apiGet("/categories", categoriesSchema));
  }

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setError("");
    setNotice("");

    const price = String(data.get("priceToman") ?? "").trim();
    const input = {
      slug: String(data.get("slug") ?? "").trim(),
      name: String(data.get("name") ?? "").trim(),
      subcategorySlug: String(data.get("subcategorySlug") ?? ""),
      priceToman: price ? Number(price) : null,
      weight: String(data.get("weight") ?? "").trim() || null,
      description: String(data.get("description") ?? "").trim() || null,
      imageUrl: String(data.get("imageUrl") ?? "").trim() || null,
      ingredients: String(data.get("ingredients") ?? "").trim() || null,
      allergens: String(data.get("allergens") ?? "").trim() || null,
      storageInstructions: String(data.get("storageInstructions") ?? "").trim() || null,
      usageInstructions: String(data.get("usageInstructions") ?? "").trim() || null,
      shelfLife: String(data.get("shelfLife") ?? "").trim() || null,
      isPublished: data.get("isPublished") === "on",
      sortOrder: Number(data.get("sortOrder")),
    };

    let validatedInput: z.infer<typeof catalogProductWriteSchema>;
    try {
      validatedInput = catalogProductWriteSchema.parse(input);
    } catch (cause) {
      setError(cause instanceof z.ZodError
        ? cause.issues.map((issue) => issue.message).join("، ")
        : "اطلاعات محصول معتبر نیست.");
      return;
    }

    setSaving(true);
    try {
      const path = editingProduct
        ? `/admin/catalog/products/${encodeURIComponent(editingProduct.slug)}`
        : "/admin/catalog/products";
      await apiRequest(path, editingProduct ? "PATCH" : "POST", mutationResultSchema, validatedInput);
      setEditingProduct(null);
      form.reset();
      setNotice("اطلاعات محصول ذخیره شد.");

      try {
        const refreshed = await apiGet("/admin/catalog/products?page=1&pageSize=100", adminProductsSchema);
        setProducts(refreshed);
      } catch {
        setError("محصول ذخیره شد، اما تازه‌سازی فهرست ناموفق بود. صفحه را دوباره بارگذاری کنید.");
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "ذخیرهٔ محصول ناموفق بود.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteProduct(product: AdminProduct) {
    if (!window.confirm(`محصول «${product.name}» حذف شود؟`)) return;
    setDeletingSlug(product.slug);
    setError("");
    setNotice("");
    try {
      await apiRequest(
        `/admin/catalog/products/${encodeURIComponent(product.slug)}`,
        "DELETE",
        z.object({ success: z.boolean() }),
      );
      setProducts((current) => current.filter((item) => item.slug !== product.slug));
      if (editingProduct?.slug === product.slug) setEditingProduct(null);
      setNotice("محصول حذف شد.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "حذف محصول ناموفق بود.");
    } finally {
      setDeletingSlug("");
    }
  }

  if (!loading && accessDenied) {
    return (
      <main className="admin-page">
        <Link className="back-link" href="/account">← بازگشت به حساب کاربری</Link>
        <h1>مدیریت کاتالوگ</h1>
        <PageState kind="error" title="دسترسی به کاتالوگ ممکن نیست" description={error}>
          <Link className="admin-secondary" href="/login">ورود به حساب مدیر</Link>
        </PageState>
      </main>
    );
  }

  if (!loading && loadFailed) {
    return (
      <main className="admin-page">
        <Link className="back-link" href="/account">← بازگشت به حساب کاربری</Link>
        <span className="eyebrow">مدیریت فروشگاه</span>
        <h1>کاتالوگ محصولات</h1>
        <PageState kind="error" title="کاتالوگ در دسترس نیست" description={error}>
          <button className="primary" type="button" onClick={loadCatalog}>تلاش دوباره</button>
        </PageState>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <Link className="back-link" href="/account">← بازگشت به حساب کاربری</Link>
      <span className="eyebrow">مدیریت فروشگاه</span>
      <h1>کاتالوگ محصولات</h1>
      <p>قیمت و مشخصات را فقط بر اساس اطلاعات تأییدشدهٔ محصول وارد کنید.</p>

      {error && <p className="form-error" role="alert">{error}</p>}
      {notice && <p className="admin-notice" role="status">{notice}</p>}

      <section className="admin-panel" id="catalog-product-form">
        <h2>{editingProduct ? `ویرایش ${editingProduct.name}` : "افزودن محصول"}</h2>
        <form className="admin-product-form" key={editingProduct?.slug ?? "new-product"} onSubmit={saveProduct}>
          <label>
            شناسهٔ محصول (slug)
            <input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={160} defaultValue={editingProduct?.slug ?? ""} readOnly={Boolean(editingProduct)} />
          </label>
          <label>
            نام محصول
            <input name="name" required maxLength={160} defaultValue={editingProduct?.name ?? ""} />
          </label>
          <label>
            زیر‌دسته
            <select name="subcategorySlug" required disabled={loading || categories.length === 0} defaultValue={editingProduct?.subcategorySlug ?? ""}>
              <option value="" disabled>انتخاب کنید</option>
              {categories.map((category) => (
                <optgroup key={category.slug} label={category.name}>
                  {category.subcategories.map((subcategory) => (
                    <option key={subcategory.slug} value={subcategory.slug}>{subcategory.name}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
          <label>
            قیمت (تومان)
            <input name="priceToman" type="number" min={0} step={1} defaultValue={editingProduct?.priceToman ?? ""} />
          </label>
          <label>
            وزن یا بسته‌بندی
            <input name="weight" maxLength={80} defaultValue={editingProduct?.weight ?? ""} />
          </label>
          <label>
            ترتیب نمایش
            <input name="sortOrder" type="number" min={0} step={1} required defaultValue={editingProduct?.sortOrder ?? products.length} />
          </label>
          <label className="admin-field-wide">
            توضیحات
            <textarea name="description" rows={3} defaultValue={editingProduct?.description ?? ""} />
          </label>
          <label className="admin-field-wide">
            نشانی تصویر
            <input name="imageUrl" type="url" defaultValue={editingProduct?.imageUrl ?? ""} />
          </label>
          <details className="admin-field-wide">
            <summary>اطلاعات تکمیلی محصول</summary>
            <div className="admin-product-form">
              <label>ترکیبات<input name="ingredients" defaultValue={editingProduct?.ingredients ?? ""} /></label>
              <label>آلرژن‌ها<input name="allergens" defaultValue={editingProduct?.allergens ?? ""} /></label>
              <label>روش نگهداری<input name="storageInstructions" defaultValue={editingProduct?.storageInstructions ?? ""} /></label>
              <label>روش مصرف<input name="usageInstructions" defaultValue={editingProduct?.usageInstructions ?? ""} /></label>
              <label>مدت نگهداری<input name="shelfLife" maxLength={120} defaultValue={editingProduct?.shelfLife ?? ""} /></label>
            </div>
          </details>
          <label className="admin-publish-toggle">
            <input name="isPublished" type="checkbox" defaultChecked={editingProduct?.isPublished ?? true} />
            نمایش در فروشگاه
          </label>
          <div className="admin-form-actions admin-field-wide">
            <button className="primary" type="submit" aria-busy={saving} disabled={saving || loading || categories.length === 0}>
              {saving ? "در حال ذخیره…" : editingProduct ? "ذخیرهٔ تغییرات" : "افزودن محصول"}
            </button>
            {editingProduct && (
              <button className="admin-secondary" type="button" disabled={saving} onClick={() => setEditingProduct(null)}>
                انصراف از ویرایش
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="admin-panel">
        <div className="admin-list-head">
          <h2>محصولات</h2>
          <label>
            جستجو
            <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="نام یا شناسهٔ محصول" />
          </label>
        </div>
        {loading ? <PageState kind="loading" title="در حال دریافت کاتالوگ" /> : visibleProducts.length === 0 ? (
          <PageState
            kind="empty"
            title={search ? "محصولی با این جستجو پیدا نشد" : "هنوز محصولی ثبت نشده"}
            description={search ? "نام یا شناسهٔ دیگری را جستجو کن." : "با فرم بالا اولین محصول را به کاتالوگ اضافه کن."}
          >
            {search
              ? <button className="admin-secondary" type="button" onClick={() => setSearch("")}>پاک‌کردن جستجو</button>
              : <a className="primary" href="#catalog-product-form">افزودن محصول</a>}
          </PageState>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-products-table">
              <thead>
                <tr><th>محصول</th><th>دسته</th><th>قیمت</th><th>وضعیت</th><th>عملیات</th></tr>
              </thead>
              <tbody>
                {visibleProducts.map((product) => (
                  <tr key={product.slug}>
                    <td><strong>{product.name}</strong><small>{product.slug}</small></td>
                    <td>{product.categoryName} / {product.subcategoryName}</td>
                    <td>{product.priceToman === null ? "ثبت نشده" : `${product.priceToman.toLocaleString("fa-IR")} تومان`}</td>
                    <td>{product.isPublished ? "منتشرشده" : "پیش‌نویس"}</td>
                    <td>
                      <div className="admin-row-actions">
                        <button className="admin-secondary" type="button" onClick={() => setEditingProduct(product)}>ویرایش</button>
                        <button className="admin-danger" type="button" disabled={deletingSlug === product.slug} onClick={() => deleteProduct(product)}>
                          {deletingSlug === product.slug ? "در حال حذف…" : "حذف"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {!loading && !loadFailed && <TaxonomyManager categories={categories} refreshCategories={refreshCategories} />}
    </main>
  );
}
