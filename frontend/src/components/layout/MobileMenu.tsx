"use client";

import { useRef } from "react";
import Link from "next/link";
import type { CatalogCategory } from "@/lib/products";
import { useDialog } from "@/lib/use-dialog";
import { Icon } from "@/components/icons";
import styles from "./site-header.module.css";
import { CurrentUser } from "@/lib/useCurrentUser";

type Props = {
  open: boolean;
  onClose: () => void;
  categories: CatalogCategory[];
  user: CurrentUser | null | undefined;
  logoutBusy: boolean;
  onLogout: () => void;
};

export function MobileMenu({ open, onClose, categories, user, logoutBusy, onLogout }: Props) {
  const ref = useRef<HTMLElement | null>(null);
  useDialog(open, ref, onClose);
  if (!open) return null;

  return (
    <div className="backdrop" onClick={onClose}>
      <aside
        id="mobile-menu"
        ref={ref}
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
          <button type="button" className="icon-btn" data-autofocus aria-label="بستن منو" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>

        <nav className={`drawer-body mobile-nav ${styles.drawerScroll}`} aria-label="منوی موبایل">
          <Link href="/products" onClick={onClose}>
            همهٔ محصولات
          </Link>
          {categories.map((category) => (
            // name مشترک: با بازشدن یک دسته، بقیه بسته می‌شوند
            <details key={category.slug} name="mobile-category">
              <summary>
                <span>
                  <span aria-hidden="true">{category.symbol}</span> {category.name}
                </span>
                <Icon name="chevron-down" size={16} />
              </summary>
              <Link href={`/categories/${category.slug}`} onClick={onClose}>
                همهٔ {category.name}
              </Link>
              {category.subcategories.map((sub) => (
                <Link
                  key={sub.slug}
                  href={`/categories/${category.slug}?subcategory=${sub.slug}`}
                  onClick={onClose}
                >
                  {sub.name}
                </Link>
              ))}
            </details>
          ))}
          <Link href="/#story" onClick={onClose}>
            قصهٔ خاتون
          </Link>
        </nav>

        <div className="drawer-foot">
          {user === null && (
            <>
              <Link className="btn btn--block" href="/login" onClick={onClose}>
                ورود
              </Link>
              <Link className="btn btn--secondary btn--block" href="/register" onClick={onClose}>
                ثبت‌نام
              </Link>
            </>
          )}
          {user && (
            <>
              <Link className="btn btn--block" href="/account" onClick={onClose}>
                حساب کاربری
              </Link>
              <Link className="btn btn--secondary btn--block" href="/account/wishlist" onClick={onClose}>
                علاقه‌مندی‌ها
              </Link>
              <button type="button" className="btn btn--secondary btn--block" disabled={logoutBusy} onClick={onLogout}>
                {logoutBusy ? "در حال خروج…" : "خروج"}
              </button>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}