"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { apiGet } from "@/lib/api";
import { categoriesSchema, type CatalogCategory } from "@/lib/products";
import { useShopState } from "@/lib/shop-state";

export function SiteHeader({
  onCartOpen,
  cartOpen = false,
}: {
  onCartOpen?: () => void;
  cartOpen?: boolean;
}) {
  const [categories, setCategories] = useState<CatalogCategory[]>([]);
  const [categoryError, setCategoryError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const { cart, favorites } = useShopState();
  const pathname = usePathname();
  const cartCount = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);

  useEffect(() => {
    let active = true;
    apiGet("/categories", categoriesSchema)
      .then((result) => {
        if (active) setCategories(result);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        console.error("Could not load navigation categories", cause);
        setCategoryError("دسته‌بندی‌ها در دسترس نیستند.");
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <>
      <div className="announcement">
        ادویه‌های تازه و سبزیجات خشک خاتون؛ برای عطر و طعم آشپزی هر روز
      </div>
      <header className="topbar site-header">
        <Link className="brand" href="/" aria-label="خاتون، صفحهٔ اصلی">خاتون<span>.</span></Link>
        <button
          className={`mobile-menu-toggle${menuOpen ? " is-open" : ""}`}
          type="button"
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          aria-label={menuOpen ? "بستن منو" : "بازکردن منو"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span aria-hidden="true" />
        </button>
        <nav id="primary-navigation" className={`site-nav${menuOpen ? " is-open" : ""}`} aria-label="ناوبری اصلی">
          <details className="category-menu">
            <summary>دسته‌بندی‌ها</summary>
            <div className="category-menu-panel">
              <Link href="/products" onClick={closeMenu}>همهٔ محصولات</Link>
              {categoryError ? (
                <p role="status">{categoryError}</p>
              ) : categories.map((category) => (
                <Link href={`/categories/${category.slug}`} key={category.slug} onClick={closeMenu}>
                  {category.name}
                </Link>
              ))}
            </div>
          </details>
          <Link href="/products" onClick={closeMenu} aria-current={pathname.startsWith("/products") ? "page" : undefined}>محصولات</Link>
          <Link href="/#story" onClick={closeMenu}>قصهٔ خاتون</Link>
        </nav>
        <form className="site-search" action="/products" method="get" role="search">
          <label className="visually-hidden" htmlFor="site-search-input">جستجوی محصولات</label>
          <input id="site-search-input" type="search" name="q" placeholder="جستجو در محصولات" />
          <button type="submit" className="site-search-submit" aria-label="جستجو در محصولات">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
              <path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </form>
        <div className="header-actions">
          <Link className="account-link" href="/account" aria-current={pathname.startsWith("/account") ? "page" : undefined}>حساب کاربری</Link>
          <Link
            className="wishlist-link"
            href="/account/wishlist"
            aria-current={pathname === "/account/wishlist" ? "page" : undefined}
            aria-label={`علاقه‌مندی‌ها، ${favorites.length.toLocaleString("fa-IR")} محصول`}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M20.8 4.7a5.5 5.5 0 0 0-7.8 0L12 5.8l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.5 1-1a5.5 5.5 0 0 0 0-7.8Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
            </svg>
            <b aria-live="polite">{favorites.length.toLocaleString("fa-IR")}</b>
          </Link>
          {onCartOpen ? (
            <button
              className="bag"
              type="button"
              onClick={onCartOpen}
              aria-expanded={cartOpen}
              aria-controls={cartOpen ? "cart-drawer" : undefined}
              aria-label={`سبد خرید، ${cartCount.toLocaleString("fa-IR")} کالا`}
            >
              <BagIcon />
              <span className="bag-label">سبد خرید</span>
              <span className="bag-count" aria-live="polite">{cartCount.toLocaleString("fa-IR")}</span>
            </button>
          ) : (
            <Link className="bag" href="/checkout" aria-label={`رفتن به سبد خرید، ${cartCount.toLocaleString("fa-IR")} کالا`}>
              <BagIcon />
              <span className="bag-label">سبد خرید</span>
              <span className="bag-count" aria-live="polite">{cartCount.toLocaleString("fa-IR")}</span>
            </Link>
          )}
        </div>
      </header>
    </>
  );
}

function BagIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 8h12l1 12H5L6 8Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M9 9V6a3 3 0 0 1 6 0v3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}
