import { PageState } from "@/components/page-state";

export default function AdminLoading() {
  return (
    <main className="admin-page">
      <span className="eyebrow">مدیریت فروشگاه</span>
      <h1>پنل مدیریت</h1>
      <PageState kind="loading" title="در حال آماده‌سازی پنل مدیریت" />
    </main>
  );
}
