import Link from "next/link";
import { PageState } from "@/components/page-state";

export default function AuthLoading() {
  return (
    <main className="auth-page">
      <Link className="brand" href="/">خاتون<span>.</span></Link>
      <section className="auth-card">
        <span className="eyebrow">حساب کاربری</span>
        <h1>در حال آماده‌سازی</h1>
        <PageState kind="loading" title="در حال بارگذاری صفحه" />
      </section>
    </main>
  );
}
