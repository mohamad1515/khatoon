"use client";

export default function ProductsError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="page container">
      <div className="empty-state" role="alert">
        <h2>دریافت فهرست محصولات با خطا روبه‌رو شد</h2>
        <p>اتصال سرویس را بررسی کن و دوباره تلاش کن.</p>
        <button className="btn" type="button" onClick={reset}>تلاش دوباره</button>
      </div>
    </div>
  );
}
