"use client";

export default function ProductsError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="all-products-page">
      <div className="catalog-status form-error" role="alert">
        <div>
          <p>دریافت فهرست محصولات با خطا روبه‌رو شد.</p>
          <button className="primary" type="button" onClick={reset}>تلاش دوباره</button>
        </div>
      </div>
    </main>
  );
}
