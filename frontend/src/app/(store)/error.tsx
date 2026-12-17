"use client";

export default function StoreError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="page container">
      <div className="empty-state" role="alert">
        <h2>مشکلی پیش آمد</h2>
        <p>بارگذاری این صفحه ناموفق بود. دوباره تلاش کن.</p>
        <button className="btn" type="button" onClick={reset}>تلاش دوباره</button>
      </div>
    </div>
  );
}
