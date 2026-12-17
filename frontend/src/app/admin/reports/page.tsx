"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { z } from "zod";
import { apiGet } from "@/lib/api";

const reportSchema = z.object({
  userCount: z.number(),
  orderCount: z.number(),
  paidRevenueToman: z.number(),
  pendingOrderCount: z.number(),
  lowStockCount: z.number(),
});

export default function AdminReportsPage() {
  const [report, setReport] = useState<z.infer<typeof reportSchema> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiGet("/admin/reports/summary", reportSchema)
      .then(setReport)
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "دریافت گزارش ناموفق بود."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="admin-page">
      <Link className="back-link" href="/account">← بازگشت به حساب کاربری</Link>
      <span className="eyebrow">مدیریت فروشگاه</span>
      <h1>گزارش‌های فروشگاه</h1>
      {error && <p className="form-error" role="alert">{error}</p>}
      {loading ? <p role="status">در حال محاسبهٔ گزارش…</p> : report && (
        <section className="admin-panel">
          <div className="admin-taxonomy-list">
            <article><strong>{report.userCount.toLocaleString("fa-IR")}</strong><p>کاربر ثبت‌شده</p></article>
            <article><strong>{report.orderCount.toLocaleString("fa-IR")}</strong><p>کل سفارش‌ها</p></article>
            <article><strong>{report.paidRevenueToman.toLocaleString("fa-IR")} تومان</strong><p>فروش پرداخت‌شده</p></article>
            <article><strong>{report.pendingOrderCount.toLocaleString("fa-IR")}</strong><p>سفارش در انتظار تأیید</p></article>
            <article><strong>{report.lowStockCount.toLocaleString("fa-IR")}</strong><p>کالاهای موجودی کم یا رزروشده</p></article>
          </div>
        </section>
      )}
    </main>
  );
}
