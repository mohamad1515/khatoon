import { EmptyState } from "@/components/ui/empty-state";

export default function NotFound() {
  return (
    <div className="page container">
      <EmptyState icon="search" title="صفحه‌ای که دنبالش بودی پیدا نشد"
        text="ممکن است نشانی تغییر کرده باشد یا محصول دیگر در کاتالوگ نباشد." actionHref="/products" actionLabel="دیدن همهٔ محصولات" />
    </div>
  );
}
