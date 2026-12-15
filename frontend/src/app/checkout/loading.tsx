import { PageState } from "@/components/page-state";

export default function CheckoutLoading() {
  return (
    <main className="checkout-page">
      <h1>تکمیل خرید</h1>
      <PageState kind="loading" title="در حال آماده‌سازی خرید" />
    </main>
  );
}
