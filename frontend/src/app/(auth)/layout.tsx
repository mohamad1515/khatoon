export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { apiGet } from "@/lib/api";
import { productsSchema, type Product } from "@/lib/products";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AuthLayout({ children }: { children: ReactNode }) {
  const products: Product[] = await apiGet("/products?pageSize=12", productsSchema).catch(() => []);
  const photos = products.filter((product) => product.imageUrl).slice(0, 3);

  return (
    <main id="main-content" className="auth-shell">
      <aside className="auth-visual" aria-hidden="true">
        <div className="auth-visual-copy">
          <Link className="brand brand--light" href="/" tabIndex={-1}>خاتون<span>.</span></Link>
          <p className="auth-quote">طعم خوبِ خانه،<br />برای هر روز.</p>
          <p className="auth-sub">ادویه‌های خوش‌عطر، چاشنی و سبزی خشک با مواد اولیهٔ باکیفیت.</p>
        </div>
        {photos.length > 0 ? (
          <div className="auth-photos">
            {photos.map((product, index) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={product.slug} className={`auth-photo auth-photo--${index + 1}`} src={product.imageUrl ?? ""} alt="" loading="eager" />
            ))}
          </div>
        ) : (
          <div className="auth-pattern" style={{ "--tone": "#c88b50" } as CSSProperties} />
        )}
      </aside>
      <section className="auth-panel">{children}</section>
    </main>
  );
}
