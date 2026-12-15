import { PageState } from "@/components/page-state";

export default function ProductsLoading() {
  return (
    <main className="all-products-page">
      <span className="eyebrow">محصولات خاتون</span>
      <h1>محصولات</h1>
      <PageState kind="loading" title="در حال دریافت محصولات" />
    </main>
  );
}
