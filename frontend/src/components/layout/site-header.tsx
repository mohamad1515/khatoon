"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { z } from "zod";
import { apiGet, apiRequest } from "@/lib/api";
import { AUTH_CHANGED_EVENT, notifyAuthChanged } from "@/lib/auth-events";
import type { CatalogCategory } from "@/lib/products";
import { resetShopState, useShopState } from "@/lib/shop-state";
import { useDialog } from "@/lib/use-dialog";
import { formatNumber } from "@/lib/format";
import { Icon } from "@/components/icons";
import { showToast } from "@/components/toast";
import { CartDrawer } from "./cart-drawer";

const meSchema = z.object({ fullName: z.string() });

export function SiteHeader({ categories }: { categories: CatalogCategory[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const { cart, favorites } = useShopState();
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [user, setUser] = useState<{ fullName: string } | null | undefined>(
    undefined,
  );
  const [logoutBusy, setLogoutBusy] = useState(false);
  const catRef = useRef<HTMLDivElement | null>(null);
  const menuRef = useRef<HTMLElement | null>(null);
  useDialog(menuOpen, menuRef, () => setMenuOpen(false));

  useEffect(() => {
    let active = true;
    const syncUser = () => {
      apiGet("/auth/me", meSchema)
        .then((me) => active && setUser(me))
        .catch(() => active && setUser(null));
    };
    syncUser();
    window.addEventListener(AUTH_CHANGED_EVENT, syncUser);
    return () => {
      active = false;
      window.removeEventListener(AUTH_CHANGED_EVENT, syncUser);
    };
  }, []);

  useEffect(() => {
    if (!catOpen) return;
    const onPointer = (event: MouseEvent) => {
      if (!catRef.current?.contains(event.target as Node)) setCatOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCatOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [catOpen]);

  const cartCount = Object.values(cart).reduce(
    (sum, quantity) => sum + quantity,
    0,
  );
  const isActive = (prefix: string) =>
    pathname === prefix || pathname.startsWith(`${prefix}/`);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = query.trim();
    setMenuOpen(false);
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
  }

  async function logout() {
    setLogoutBusy(true);
    try {
      await apiRequest(
        "/auth/logout",
        "POST",
        z.object({ success: z.boolean() }),
      );
      await resetShopState();
      notifyAuthChanged();
      setUser(null);
      setMenuOpen(false);
      router.push("/");
      router.refresh();
    } catch {
      showToast("خروج از حساب ناموفق بود.");
    } finally {
      setLogoutBusy(false);
    }
  }

  const searchForm = (
    <form
      className={`header-search ${query ? "has-value" : ""}`}
      role="search"
      onSubmit={search}
    >
      <label className="visually-hidden" htmlFor="site-search">
        جستجوی محصولات
      </label>

      <input
        id="site-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="جستجوی محصولات…"
        maxLength={100}
      />

      <Icon name="search" size={20} />

      <button
        type="button"
        className="search-clear"
        aria-label="پاک کردن جستجو"
        tabIndex={query ? 0 : -1}
        onClick={() => setQuery("")}
      >
        ×
      </button>
    </form>
  );

  return (
    <>
      <header className="site-header">
        <div className="container header-row">
          <button
            type="button"
            className="icon-btn header-burger"
            aria-label="بازکردن منو"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen(true)}
          >
            <Icon name="menu" />
          </button>

          <Link className="brand" href="/" aria-label="خاتون، صفحهٔ اصلی">
            خاتون<span>.</span>
          </Link>

          <nav className="header-nav" aria-label="ناوبری اصلی">
            <Link
              href="/products"
              aria-current={isActive("/products") ? "page" : undefined}
            >
              محصولات
            </Link>
            <div className="nav-dropdown" ref={catRef}>
              <button
                type="button"
                aria-expanded={catOpen}
                aria-controls="category-menu"
                aria-current={isActive("/categories") ? "page" : undefined}
                onClick={() => setCatOpen((value) => !value)}
              >
                دسته‌بندی‌ها <Icon name="chevron-down" size={16} />
              </button>
              {catOpen && (
                <div id="category-menu" className="dropdown-panel">
                  {categories.length === 0 && (
                    <p className="muted">دسته‌بندی‌ای ثبت نشده است.</p>
                  )}
                  {categories.map((category) => (
                    <div key={category.slug} className="dropdown-col">
                      <Link
                        className="dropdown-title"
                        href={`/categories/${category.slug}`}
                        onClick={() => setCatOpen(false)}
                      >
                        <span aria-hidden="true">{category.symbol}</span>{" "}
                        {category.name}
                      </Link>
                      {category.subcategories.map((sub) => (
                        <Link
                          key={sub.slug}
                          href={`/categories/${category.slug}?subcategory=${sub.slug}`}
                          onClick={() => setCatOpen(false)}
                        >
                          {sub.name}
                        </Link>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <Link href="/#story">قصهٔ خاتون</Link>
          </nav>

          <div className="header-desktop-search">{searchForm}</div>

          <div className="header-actions">
            <Link
              className="icon-btn"
              href="/account/wishlist"
              aria-label={`علاقه‌مندی‌ها، ${formatNumber(favorites.length)} محصول`}
            >
              <Icon name="heart" />
              {favorites.length > 0 && (
                <span className="count num" aria-hidden="true">
                  {formatNumber(favorites.length)}
                </span>
              )}
            </Link>
            <button
              type="button"
              className="icon-btn"
              aria-label={`سبد خرید، ${formatNumber(cartCount)} کالا`}
              aria-expanded={cartOpen}
              aria-controls={cartOpen ? "cart-drawer" : undefined}
              onClick={() => setCartOpen(true)}
            >
              <Icon name="bag" />
              {cartCount > 0 && (
                <span className="count num" aria-hidden="true">
                  {formatNumber(cartCount)}
                </span>
              )}
            </button>
            {user === null ? (
              <Link className="btn btn--sm header-login" href="/login">
                ورود / ثبت‌نام
              </Link>
            ) : (
              <>
                <Link
                  className="icon-btn header-account"
                  href="/account"
                  aria-label="حساب کاربری"
                >
                  <Icon name="user" />
                </Link>
                {user && (
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label="خروج"
                    title="خروج از حساب"
                    disabled={logoutBusy}
                    onClick={() => void logout()}
                  >
                    <Icon name="logout" />
                  </button>
                )}
              </>
            )}
          </div>
        </div>
        <div className="container header-mobile-search">{searchForm}</div>
      </header>

      {menuOpen && (
        <div className="backdrop" onClick={() => setMenuOpen(false)}>
          <aside
            id="mobile-menu"
            ref={menuRef}
            className="drawer drawer--start"
            role="dialog"
            aria-modal="true"
            aria-label="منوی اصلی"
            tabIndex={-1}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="drawer-head">
              <span className="brand">
                خاتون<span>.</span>
              </span>
              <button
                type="button"
                className="icon-btn"
                data-autofocus
                aria-label="بستن منو"
                onClick={() => setMenuOpen(false)}
              >
                <Icon name="close" />
              </button>
            </div>
            <nav className="drawer-body mobile-nav" aria-label="منوی موبایل">
              <Link href="/products" onClick={() => setMenuOpen(false)}>
                همهٔ محصولات
              </Link>
              {categories.map((category) => (
                <details key={category.slug}>
                  <summary>
                    <span>
                      <span aria-hidden="true">{category.symbol}</span>{" "}
                      {category.name}
                    </span>
                    <Icon name="chevron-down" size={16} />
                  </summary>
                  <Link
                    href={`/categories/${category.slug}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    همهٔ {category.name}
                  </Link>
                  {category.subcategories.map((sub) => (
                    <Link
                      key={sub.slug}
                      href={`/categories/${category.slug}?subcategory=${sub.slug}`}
                      onClick={() => setMenuOpen(false)}
                    >
                      {sub.name}
                    </Link>
                  ))}
                </details>
              ))}
              <Link href="/#story" onClick={() => setMenuOpen(false)}>
                قصهٔ خاتون
              </Link>
            </nav>
            <div className="drawer-foot">
              {user === null ? (
                <>
                  <Link
                    className="btn btn--block"
                    href="/login"
                    onClick={() => setMenuOpen(false)}
                  >
                    ورود
                  </Link>
                  <Link
                    className="btn btn--secondary btn--block"
                    href="/register"
                    onClick={() => setMenuOpen(false)}
                  >
                    ثبت‌نام
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    className="btn btn--block"
                    href="/account"
                    onClick={() => setMenuOpen(false)}
                  >
                    حساب کاربری
                  </Link>
                  <Link
                    className="btn btn--secondary btn--block"
                    href="/account/wishlist"
                    onClick={() => setMenuOpen(false)}
                  >
                    علاقه‌مندی‌ها
                  </Link>
                  {user && (
                    <button
                      type="button"
                      className="btn btn--secondary btn--block"
                      disabled={logoutBusy}
                      onClick={() => void logout()}
                    >
                      {logoutBusy ? "در حال خروج…" : "خروج"}
                    </button>
                  )}
                </>
              )}
            </div>
          </aside>
        </div>
      )}

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
