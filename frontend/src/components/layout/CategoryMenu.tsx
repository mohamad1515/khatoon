"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import type { CatalogCategory } from "@/lib/products";
import { Icon } from "@/components/icons";
import styles from "./site-header.module.css";

type Props = { categories: CatalogCategory[]; current: boolean };

export function CategoryMenu({ categories, current }: Props) {
  const [open, setOpen] = useState(false);
  const [activeSlug, setActiveSlug] = useState<string>();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const active = categories.find((c) => c.slug === activeSlug) ?? categories[0];
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      onBlur={(event) => {
        const next = event.relatedTarget;
        if (next && !event.currentTarget.contains(next)) close();
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className={styles.navItem}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        data-current={current || undefined}
        onClick={() => setOpen((value) => !value)}
      >
        دسته‌بندی‌ها <Icon name="chevron-down" size={16} />
      </button>

      {open && (
        <div id={panelId} className={`container ${styles.megaWrap}`}>
          {!active ? (
            <div className={styles.mega}>
              <p className={styles.empty}>دسته‌بندی‌ای ثبت نشده است.</p>
            </div>
          ) : (
            <div className={`${styles.mega} ${styles.megaGrid}`}>
              <ul className={styles.rail}>
                {categories.map((category) => (
                  <li key={category.slug}>
                    <button
                      type="button"
                      aria-pressed={category.slug === active.slug}
                      onPointerEnter={(e) => {
                        if (e.pointerType === "mouse") setActiveSlug(category.slug);
                      }}
                      onClick={() => setActiveSlug(category.slug)}
                    >
                      <span aria-hidden="true">{category.symbol}</span>
                      <span>{category.name}</span>
                      <Icon name="chevron-down" size={14} />
                    </button>
                  </li>
                ))}
              </ul>

              {/* key باعث می‌شود با تعویض دسته، اسکرول به بالا برگردد */}
              <div key={active.slug} className={styles.pane}>
                <div className={styles.paneHead}>
                  <h2>{active.name}</h2>
                  <Link href={`/categories/${active.slug}`} onClick={close}>
                    مشاهدهٔ همه
                  </Link>
                </div>
                <ul className={styles.subs}>
                  {active.subcategories.map((sub) => (
                    <li key={sub.slug}>
                      <Link
                        href={`/categories/${active.slug}?subcategory=${sub.slug}`}
                        onClick={close}
                      >
                        {sub.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}