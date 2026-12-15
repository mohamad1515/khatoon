import { PageState } from "@/components/page-state";

export default function CategoriesLoading() {
  return (
    <main className="product-detail">
      <span className="eyebrow">دسته‌بندی خاتون</span>
      <h1>محصولات دسته‌بندی</h1>
      <PageState kind="loading" title="در حال دریافت دسته‌بندی" />
    </main>
  );
}
