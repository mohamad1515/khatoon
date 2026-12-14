"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { apiGet } from "@/lib/api";
import { useShopState } from "@/lib/shop-state";
import { categoriesSchema, productsSchema, type Product, type CatalogCategory } from "@/lib/products";

type PricedProduct = Product & { priceToman: number };

const toman = (price: number) => `${price.toLocaleString("fa-IR")} تومان`;

function Icon({ name, size = 20, filled = false }: { name: "search" | "heart" | "close"; size?: number; filled?: boolean }) {
  if (name === "search") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
        <path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (name === "heart") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} aria-hidden="true">
        <path d="M20.8 4.7a5.5 5.5 0 0 0-7.8 0L12 5.8l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.5 1-1a5.5 5.5 0 0 0 0-7.8Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export default function Home() {
  const [categories, setCategories] = useState<CatalogCategory[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState("");
  const [query, setQuery] = useState("");
  const [activeCategorySlug, setActiveCategorySlug] = useState<string | null>(null);
  const [activeSubcategorySlug, setActiveSubcategorySlug] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const drawerRef = useRef<HTMLElement | null>(null);
  const { cart, favorites, add, changeQuantity, toggleFavorite } = useShopState();

  useEffect(() => {
    let active = true;

    Promise.all([
      apiGet("/categories", categoriesSchema),
      apiGet("/products", productsSchema),
    ])
      .then(([nextCategories, nextProducts]) => {
        if (!active) return;
        setCategories(nextCategories);
        setProducts(nextProducts);
      })
      .catch((error: unknown) => {
        if (!active) return;
        console.error("Could not load catalog data", error);
        setCatalogError("دریافت دسته‌بندی‌ها و محصولات با خطا روبه‌رو شد. اتصال سرویس را بررسی کنید.");
      })
      .finally(() => {
        if (active) setCatalogLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!cartOpen) return;
    const drawer = drawerRef.current;
    if (!drawer) return;

    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    const focusable = () => Array.from(
      drawer.querySelectorAll<HTMLElement>('button:not([disabled]),a[href],input:not([disabled]),[tabindex]:not([tabindex="-1"])'),
    );

    drawer.querySelector<HTMLElement>(".drawer-head button")?.focus();
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setCartOpen(false);
        return;
      }
      if (event.key !== "Tab") return;

      const items = focusable();
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) {
        event.preventDefault();
        drawerRef.current?.focus();
        return;
      }
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [cartOpen]);

  const selectedCategory = categories.find((category) => category.slug === activeCategorySlug);
  const filtered = useMemo(() => {
    const searchTerm = query.trim().toLocaleLowerCase();
    return products.filter((product) => {
      const categoryMatches = !activeCategorySlug || product.categorySlug === activeCategorySlug;
      const subcategoryMatches = !activeSubcategorySlug || product.subcategorySlug === activeSubcategorySlug;
      const textMatches = !searchTerm || [
        product.name,
        product.categoryName,
        product.subcategoryName,
        product.description ?? "",
      ].join(" ").toLocaleLowerCase().includes(searchTerm);
      return categoryMatches && subcategoryMatches && textMatches;
    });
  }, [activeCategorySlug, activeSubcategorySlug, products, query]);

  const cartItems = products.filter(
    (product): product is PricedProduct => product.priceToman !== null && (cart[product.slug] ?? 0) > 0,
  );
  const count = cartItems.reduce((sum, product) => sum + cart[product.slug], 0);
  const total = cartItems.reduce((sum, product) => sum + product.priceToman * cart[product.slug], 0);

  function selectCategory(categorySlug: string | null) {
    setActiveCategorySlug(categorySlug);
    setActiveSubcategorySlug(null);
  }

  return (
    <>
      <a className="skip-link" href="#main-content">رفتن به محتوای اصلی</a>
      <main id="main-content">
      <div className="announcement">
        ادویه‌های تازه و سبزیجات خشک خاتون — عطر و طعم برای آشپزی هر روز
      </div>
      <header className="topbar">
        <a className="brand" href="#home">خاتون<span>.</span></a>
        <button
          className="mobile-menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          aria-label={menuOpen ? "بستن منو" : "بازکردن منو"}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <Icon name="close" /> : <span aria-hidden="true" />}
        </button>
        <nav id="primary-navigation" className={menuOpen ? "is-open" : ""}>
          <a href="#collections" onClick={() => setMenuOpen(false)}>دسته‌بندی‌ها</a>
          <a href="#products" onClick={() => setMenuOpen(false)}>محصولات</a>
          <a href="#story" onClick={() => setMenuOpen(false)}>قصهٔ خاتون</a>
        </nav>
        <div className="header-actions">
          <a className="account-link" href="/account">حساب کاربری</a>
          <button
            className="bag"
            aria-expanded={cartOpen}
            aria-controls={cartOpen ? "cart-drawer" : undefined}
            onClick={() => setCartOpen(true)}
          >
            سبد خرید <span aria-live="polite">{count.toLocaleString("fa-IR")}</span>
          </button>
        </div>
      </header>

      <section id="home" className="hero food-hero">
        <div className="hero-copy">
          <span className="eyebrow">از آشپزخانهٔ خاتون</span>
          <h1>عطرِ خانه،<br /><em>توی هر قاشق.</em></h1>
          <p>ادویه‌های تک‌ماده‌ای و ترکیبی، سبزیجات خشک و دانه‌های خوراکی؛ برای عطر و طعم آشپزی خانگی.</p>
          <a className="primary" href="#products">دیدن محصولات <span>←</span></a>
          <div className="hero-note">انتخاب دقیق، برای آشپزی روزمره</div>
        </div>
        <div className="hero-art food-art">
          <div className="table-cloth" />
          <div className="jar jar-one"><i>ادویه</i><b>خاتون</b></div>
          <div className="jar jar-two"><i>سبزی خشک</i><b>خاتون</b></div>
          <div className="bowl"><span>عطرِ تازه</span></div>
          <div className="art-caption">MADE WITH CARE · KHATOON <span>۱ / ۳</span></div>
        </div>
      </section>

      <section className="trust">
        <span>ادویه و گیاهان خشک</span>
        <span>دسته‌بندی روشن و دقیق</span>
        <span>محصولات منتخب خاتون</span>
      </section>

      <section id="collections" className="section-head">
        <div>
          <span className="eyebrow">از هر گوشهٔ آشپزخانه</span>
          <h2>چی می‌پزی <em>امروز؟</em></h2>
        </div>
        <a href="#products">دیدن همهٔ محصولات <span>←</span></a>
      </section>
      <section className="collections food-collections">
        {categories.map((category, index) => (
          <button
            className="collection food-collection"
            style={{ "--tone": category.tone } as CSSProperties}
            onClick={() => {
              selectCategory(category.slug);
              document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
            }}
            key={category.slug}
          >
            <span>{String(index + 1).padStart(2, "0")} — خاتون</span>
            <b>{category.name}</b>
            <small>{category.subcategories.length.toLocaleString("fa-IR")} زیرمجموعه</small>
            <i>↗</i>
            <div className="category-illustration">{category.symbol}</div>
          </button>
        ))}
      </section>

      <section className="campaign spice-campaign">
        <div>
          <span className="eyebrow">کمپین عطر ادویه</span>
          <h2>یک ذره ادویه،<br /><em>یک دنیا عطر.</em></h2>
          <p>از ادویه‌های تک‌ماده‌ای تا ترکیب‌های مخصوص غذاهای ایرانی و گریل.</p>
          <a href="#products" onClick={() => selectCategory("single-spices")}>دیدن ادویه‌ها <span>←</span></a>
        </div>
        <div className="campaign-visual spices-visual">
          <b>عطرِ<br />خوشِ خانه</b>
          <span>ادویهٔ تکی · ترکیبی · چاشنی</span>
        </div>
      </section>

      <section id="products" className="section-head products-head">
        <div>
          <span className="eyebrow">از کاتالوگ خاتون</span>
          <h2>محصولات <em>خاتون</em></h2>
        </div>
        <a href="#products" onClick={() => selectCategory(null)}>همهٔ محصولات <span>←</span></a>
      </section>
      <section className="catalog-tools">
        <label className="search-box">
          <span aria-hidden="true"><Icon name="search" /></span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="جستجو در محصولات و زیرمجموعه‌ها…"
            aria-label="جستجوی محصولات"
          />
        </label>
        <div className="category-filters" aria-label="دسته‌بندی محصولات">
          <button
            className={!activeCategorySlug ? "selected" : ""}
            aria-pressed={!activeCategorySlug}
            onClick={() => selectCategory(null)}
          >
            همه
          </button>
          {categories.map((category) => (
            <button
              key={category.slug}
              className={activeCategorySlug === category.slug ? "selected" : ""}
              aria-pressed={activeCategorySlug === category.slug}
              onClick={() => selectCategory(category.slug)}
            >
              {category.name}
            </button>
          ))}
        </div>
        {selectedCategory && (
          <div className="subcategory-filters" aria-label={`زیرمجموعه‌های ${selectedCategory.name}`}>
            <button
              className={!activeSubcategorySlug ? "selected" : ""}
              aria-pressed={!activeSubcategorySlug}
              onClick={() => setActiveSubcategorySlug(null)}
            >
              همهٔ {selectedCategory.name}
            </button>
            {selectedCategory.subcategories.map((subcategory) => (
              <button
                key={subcategory.slug}
                className={activeSubcategorySlug === subcategory.slug ? "selected" : ""}
                aria-pressed={activeSubcategorySlug === subcategory.slug}
                onClick={() => setActiveSubcategorySlug(subcategory.slug)}
              >
                {subcategory.name}
              </button>
            ))}
          </div>
        )}
      </section>

      {catalogLoading && <p className="catalog-status" role="status">در حال دریافت کاتالوگ…</p>}
      {catalogError && <p className="catalog-status form-error" role="alert">{catalogError}</p>}
      {!catalogLoading && !catalogError && (
        <section className="products">
          {filtered.map((product) => (
            <article className="product" key={product.slug}>
              <div
                className="product-art food-product-art"
                style={{ "--tone": product.tone } as CSSProperties}
              >
                {product.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={product.imageUrl} alt={product.name} className="catalog-product-image" />
                ) : (
                  <div className="food-pack" role="img" aria-label={`تصویر بسته‌بندی ${product.name}`}>
                    <div className="pack-top" />
                    <b>{product.symbol}</b>
                    <strong>خاتون</strong>
                    <span>{product.name}</span>
                  </div>
                )}
                <button
                  onClick={() => toggleFavorite(product.slug)}
                  aria-label={`${favorites.includes(product.slug) ? "حذف" : "افزودن"} ${product.name} ${favorites.includes(product.slug) ? "از" : "به"} علاقه‌مندی‌ها`}
                  aria-pressed={favorites.includes(product.slug)}
                  className={`heart ${favorites.includes(product.slug) ? "is-favorite" : ""}`}
                >
                  <Icon name="heart" filled={favorites.includes(product.slug)} />
                </button>
              </div>
              <div className="product-meta">
                <span>{product.subcategoryName}</span>
                {product.weight && <span className="weight">{product.weight}</span>}
              </div>
              <h3><a href={`/products/${product.slug}`}>{product.name}</a></h3>
              {product.description && <p className="product-description">{product.description}</p>}
              <div className="product-buy">
                <div className="price">{product.priceToman === null ? "قیمت ثبت نشده" : toman(product.priceToman)}</div>
                <button
                  aria-label={product.priceToman === null ? `قیمت ${product.name} ثبت نشده` : `افزودن ${product.name} به سبد`}
                  title={product.priceToman === null ? "تا ثبت قیمت امکان افزودن به سبد نیست" : undefined}
                  disabled={product.priceToman === null}
                  onClick={() => add(product.slug)}
                  className="add-to-cart"
                >
                  +
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
      {!catalogLoading && !catalogError && filtered.length === 0 && (
        <p className="empty-results" role="status" aria-live="polite">
          محصولی در این دسته یا جستجو پیدا نشد. دستهٔ دیگری را امتحان کن.
        </p>
      )}

      <section className="campaign herb-campaign">
        <div className="herb-visual">
          <span>سبزیِ خشک،<br />عطرِ ماندگار</span>
        </div>
        <div>
          <span className="eyebrow">گیاهان معطر برای آشپزی</span>
          <h2>طعم‌های آشنا،<br /><em>همیشه در دسترس.</em></h2>
          <p>از نعنا و شوید خشک تا سبزی‌های معطر؛ محصولات را در زیرمجموعهٔ دلخواهت پیدا کن.</p>
          <a href="#products" onClick={() => selectCategory("dried-vegetables")}>
            دیدن سبزیجات خشک <span>←</span>
          </a>
        </div>
      </section>

      <section id="story" className="story food-story">
        <span className="eyebrow">قصهٔ خاتون</span>
        <p>بعضی طعم‌ها، از <em>خانه و دست‌های باحوصله</em> می‌آیند.</p>
        <a href="#collections">محصولات خانگی خاتون <span>←</span></a>
      </section>

      <footer>
        <a className="brand" href="#home">خاتون<span>.</span></a>
        <span>طعم خوبِ خانه، برای هر روز</span>
        <a href="/login">حساب کاربری</a>
        <span>© خاتون ۱۴۰۵</span>
      </footer>

      {cartOpen && (
        <div className="drawer-backdrop" onClick={() => setCartOpen(false)}>
          <aside
            id="cart-drawer"
            ref={drawerRef}
            className="cart-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-drawer-title"
            tabIndex={-1}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="drawer-head">
              <h2 id="cart-drawer-title">سبد خرید تو</h2>
              <button onClick={() => setCartOpen(false)} aria-label="بستن سبد خرید"><Icon name="close" /></button>
            </div>
            {cartItems.length === 0 ? (
              <p className="cart-empty">سبدت خالیه؛ محصولاتی که قیمت ندارند فعلاً قابل افزودن نیستند.</p>
            ) : (
              <>
                <div className="cart-items">
                  {cartItems.map((product) => (
                    <div className="cart-item" key={product.slug}>
                      <span>
                        {product.name}
                        {product.weight && <small>{product.weight}</small>}
                      </span>
                      <div>
                        <button aria-label={`کاهش تعداد ${product.name}`} onClick={() => changeQuantity(product.slug, -1)}>−</button>
                        <b>{cart[product.slug].toLocaleString("fa-IR")}</b>
                        <button aria-label={`افزایش تعداد ${product.name}`} onClick={() => add(product.slug)}>+</button>
                      </div>
                      <strong>{toman(product.priceToman * cart[product.slug])}</strong>
                    </div>
                  ))}
                </div>
                <div className="cart-total">
                  <span>جمع تقریبی</span>
                  <b>{toman(total)}</b>
                </div>
                <p className="cart-note">هزینهٔ ارسال در مرحلهٔ بعد محاسبه می‌شود.</p>
                <Link className="checkout-button" href="/checkout">ادامه برای تکمیل خرید</Link>
              </>
            )}
          </aside>
        </div>
      )}
      </main>
    </>
  );
}
