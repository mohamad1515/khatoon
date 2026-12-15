import { PageState } from "@/components/page-state";

export default function AccountLoading() {
  return (
    <main className="account-page">
      <span className="eyebrow">پنل کاربری</span>
      <h1>حساب من</h1>
      <PageState kind="loading" title="در حال دریافت اطلاعات حساب" />
    </main>
  );
}
