"use client";

export function SortSelect({ sort, hidden }: { sort: string; hidden: Record<string, string> }) {
  return (
    <form method="get" className="sort-form" aria-label="مرتب‌سازی محصولات">
      {Object.entries(hidden).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
      <label htmlFor="product-sort">مرتب‌سازی:</label>
      <select id="product-sort" name="sort" defaultValue={sort} onChange={(event) => event.currentTarget.form?.requestSubmit()}>
        <option value="featured">پیش‌فرض</option>
        <option value="name">نام محصول</option>
        <option value="price-asc">ارزان‌ترین</option>
        <option value="price-desc">گران‌ترین</option>
      </select>
      <noscript><button className="btn btn--sm" type="submit">اعمال</button></noscript>
    </form>
  );
}
