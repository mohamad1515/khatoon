"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { apiGet } from "@/lib/api";
import { productsSchema, type Product } from "@/lib/products";
import { useShopState } from "@/lib/shop-state";
import { useDialog } from "@/lib/use-dialog";
import { formatNumber, toman } from "@/lib/format";
import { Icon } from "@/components/icons";
import { showToast } from "@/components/toast";

type PricedProduct = Product & { priceToman: number };

export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLElement | null>(null);
  const { cart, add, changeQuantity, removeFromCart } = useShopState();
  const [products, setProducts] = useState<Record<string, Product>>({});
  const [failed, setFailed] = useState<string[]>([]);
  useDialog(open, ref, onClose);

  const slugs = useMemo(() => Object.keys(cart).filter((slug) => cart[slug] > 0), [cart]);
  const missing = slugs.filter((slug) => !products[slug] && !failed.includes(slug));
  const missingKey = missing.join(",");

  useEffect(() => {
    if (!open || !missingKey) return;
    let active = true;
    const wanted = missingKey.split(",");
    Promise.all(wanted.map(async (slug) => {
      try {
        return await apiGet(`/products/${encodeURIComponent(slug)}`, productsSchema.element);
      } catch {
        return null;
      }
    })).then((results) => {
      if (!active) return;
      const loaded = results.filter((item): item is Product => item !== null);
      setProducts((current) => ({ ...current, ...Object.fromEntries(loaded.map((item) => [item.slug, item])) }));
      const loadedSlugs = new Set(loaded.map((item) => item.slug));
      const bad = wanted.filter((slug) => !loadedSlugs.has(slug));
      if (bad.length) setFailed((current) => [...current, ...bad]);
    });
    return () => { active = false; };
  }, [open, missingKey]);

  if (!open) return null;

  const items = slugs
    .map((slug) => products[slug])
    .filter((product): product is PricedProduct => Boolean(product) && product.priceToman !== null);
  const count = items.reduce((sum, product) => sum + cart[product.slug], 0);
  const total = items.reduce((sum, product) => sum + product.priceToman * cart[product.slug], 0);
  const loading = missing.length > 0;

  async function change(slug: string, delta: number) {
    const persisted = delta > 0 ? await add(slug) : await changeQuantity(slug, delta);
    if (!persisted) showToast("تغییر فقط در سبد موقت ذخیره شد؛ برای ذخیره وارد حساب کاربری شوید.", "error");
  }

  async function remove(slug: string) {
    const persisted = await removeFromCart(slug);
    if (!persisted) showToast("حذف فقط در سبد موقت اعمال شد؛ برای ذخیره وارد حساب کاربری شوید.", "error");
  }

  return (
    <div className="backdrop" onClick={onClose}>
      <aside id="cart-drawer" ref={ref} className="drawer drawer--end" role="dialog" aria-modal="true"
        aria-labelledby="cart-title" tabIndex={-1} onClick={(event) => event.stopPropagation()}>
        <div className="drawer-head">
          <h2 id="cart-title">سبد خرید{count > 0 && <span className="muted num" style={{ fontWeight: 400, fontSize: "var(--fs-base)" }}> ({formatNumber(count)} کالا)</span>}</h2>
          <button type="button" className="icon-btn" data-autofocus onClick={onClose} aria-label="بستن سبد خرید"><Icon name="close" /></button>
        </div>

        {loading && items.length === 0 ? (
          <div className="drawer-body" aria-busy="true">
            {[0, 1].map((key) => (
              <div className="cart-row" key={key}>
                <span className="skeleton cart-thumb" />
                <div style={{ display: "grid", gap: 8, flex: 1 }}><span className="skeleton skeleton--text" /><span className="skeleton skeleton--text" style={{ width: "60%" }} /></div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="drawer-body drawer-empty">
            <span className="empty-icon"><Icon name="bag" size={28} /></span>
            <p>سبد خریدت خالی است.</p>
            <small className="muted">محصولاتی که قیمت ندارند فعلاً قابل افزودن نیستند.</small>
            <Link className="btn" href="/products" onClick={onClose}>دیدن محصولات</Link>
          </div>
        ) : (
          <>
            <ul className="drawer-body">
              {items.map((product) => (
                <li className="cart-row" key={product.slug}>
                  <Link className="cart-thumb" href={`/products/${product.slug}`} onClick={onClose} style={{ ["--tone" as string]: product.tone }}>
                    {product.imageUrl
                      // eslint-disable-next-line @next/next/no-img-element
                      ? <img src={product.imageUrl} alt="" />
                      : <span aria-hidden="true">{product.symbol}</span>}
                  </Link>
                  <div className="cart-info">
                    <Link href={`/products/${product.slug}`} onClick={onClose} className="cart-name">{product.name}</Link>
                    {product.weight && <small className="muted">{product.weight}</small>}
                    <div className="cart-controls">
                      <div className="stepper stepper--sm">
                        <button type="button" aria-label={`کاهش تعداد ${product.name}`} onClick={() => void change(product.slug, -1)}>−</button>
                        <b className="num" aria-live="polite">{formatNumber(cart[product.slug])}</b>
                        <button type="button" aria-label={`افزایش تعداد ${product.name}`} onClick={() => void change(product.slug, 1)}>+</button>
                      </div>
                      <strong className="num">{toman(product.priceToman * cart[product.slug])}</strong>
                    </div>
                  </div>
                  <button type="button" className="icon-btn cart-remove" aria-label={`حذف ${product.name} از سبد`}
                    onClick={() => void remove(product.slug)}><Icon name="trash" size={18} /></button>
                </li>
              ))}
            </ul>
            <div className="drawer-foot">
              <div className="cart-total"><span>جمع تقریبی</span><b className="num">{toman(total)}</b></div>
              <p className="muted" style={{ fontSize: "var(--fs-xs)" }}>هزینهٔ ارسال در مرحلهٔ بعد محاسبه می‌شود.</p>
              <Link className="btn btn--block" href="/checkout" onClick={onClose}>ادامه برای تکمیل خرید</Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
