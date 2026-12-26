"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { z } from "zod";
import { apiRequest } from "@/lib/api";
import { notifyAuthChanged } from "@/lib/auth-events";
import type { CatalogCategory } from "@/lib/products";
import { resetShopState, useShopState } from "@/lib/shop-state";
import { formatNumber } from "@/lib/format";
import { Icon } from "@/components/icons";
import { showToast } from "@/components/toast";
import { CartDrawer } from "./cart-drawer";

import styles from "./site-header.module.css";
import { SearchForm } from "./SearchForm";
import { CategoryMenu } from "./CategoryMenu";
import { MobileMenu } from "./MobileMenu";
import { useCurrentUser } from "@/lib/useCurrentUser";

function Badge({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <span className="count num" aria-hidden="true">
      {formatNumber(count)}
    </span>
  );
}

export function SiteHeader({ categories }: { categories: CatalogCategory[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const { cart, favorites } = useShopState();
  const [user, setUser] = useCurrentUser();
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [logoutBusy, setLogoutBusy] = useState(false);

  const cartCount = Object.values(cart).reduce((sum, n) => sum + n, 0);
  const isActive = (prefix: string) =>
    pathname === prefix || pathname.startsWith(`${prefix}/`);

  function search() {
    const q = query.trim();
    setMenuOpen(false);
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
  }

  async function logout() {
    setLogoutBusy(true);
    try {
      await apiRequest("/auth/logout", "POST", z.object({ success: z.boolean() }));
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

  const searchForm = <SearchForm value={query} onChange={setQuery} onSubmit={search} />;

  return (
    <>
      <header className={`site-header ${styles.header}`}>
        <div className="container header-row">
          <button
            type="button"
            className="icon-btn header-burger"
            aria-label="بازکردن منو"
            aria-expanded={menuOpen}
            aria-controls={menuOpen ? "mobile-menu" : undefined}
            onClick={() => setMenuOpen(true)}
          >
            <Icon name="menu" />
          </button>

          <Link className="brand" href="/" aria-label="خاتون، صفحهٔ اصلی">
            خاتون<span>.</span>
          </Link>

          <nav className="header-nav" aria-label="ناوبری اصلی">
            <Link
              className={styles.navItem}
              href="/products"
              aria-current={isActive("/products") ? "page" : undefined}
            >
              محصولات
            </Link>
            <CategoryMenu categories={categories} current={isActive("/categories")} />
            <Link className={styles.navItem} href="/#story">
              قصهٔ خاتون
            </Link>
          </nav>

          <div className="header-desktop-search">{searchForm}</div>

          <div className="header-actions">
            <Link
              className="icon-btn"
              href="/account/wishlist"
              aria-label={`علاقه‌مندی‌ها، ${formatNumber(favorites.length)} محصول`}
            >
              <Icon name="heart" />
              <Badge count={favorites.length} />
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
              <Badge count={cartCount} />
            </button>
            {user === null && (
              <Link className="btn btn--sm header-login" href="/login">
                ورود / ثبت‌نام
              </Link>
            )}
            {user && (
              <>
                <Link className="icon-btn header-account" href="/account" aria-label="حساب کاربری">
                  <Icon name="user" />
                </Link>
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
              </>
            )}
          </div>
        </div>
        <div className="container header-mobile-search">{searchForm}</div>
      </header>

      <MobileMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        categories={categories}
        user={user}
        logoutBusy={logoutBusy}
        onLogout={() => void logout()}
      />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}