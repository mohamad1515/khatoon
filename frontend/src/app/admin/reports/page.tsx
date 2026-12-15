"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { z } from "zod";
import { apiGet } from "@/lib/api";
import { PageState } from "@/components/page-state";

const reportSchema = z.object({
  userCount: z.number(),
  orderCount: z.number(),
  paidRevenueToman: z.number(),
  pendingOrderCount: z.number(),
  lowStockCount: z.number(),
});

function fetchReport() {
  return apiGet("/admin/reports/summary", reportSchema);
}

export default function AdminReportsPage() {
  const [report, setReport] = useState<z.infer<typeof reportSchema> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadReport() {
    setLoading(true);
    setError("");
    try {
      setReport(await fetchReport());
      setError("");
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "دریافت گزارش ناموفق بود.";
      setError(message.includes("(401)")
        ? "برای دیدن گزارش‌ها باید وارد حساب مدیر شوید."
        : message.includes("(403)")
          ? "حساب شما مجوز مشاهدهٔ گزارش‌ها را ندارد."
          : message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetchReport().then((result) => {
      if (active) setReport(result);
    }).catch((cause: unknown) => {
      if (!active) return;
      const message = cause instanceof Error ? cause.message : "دریافت گزارش ناموفق بود.";
      setError(message.includes("(401)")
        ? "برای دیدن گزارش‌ها باید وارد حساب مدیر شوید."
        : message.includes("(403)")
          ? "حساب شما مجوز مشاهدهٔ گزارش‌ها را ندارد."
          : message);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="admin-page">
      <Link className="back-link" href="/account">← بازگشت به حساب کاربری</Link>
      <span className="eyebrow">مدیریت فروشگاه</span>
      <h1>گزارش‌های فروشگاه</h1>
      {loading ? <PageState kind="loading" title="در حال محاسبهٔ گزارش‌ها" /> : error ? (
        <PageState kind="error" title="گزارش‌ها در دسترس نیستند" description={error}>
          <button className="primary" type="button" onClick={() => void loadReport()}>تلاش دوباره</button>
          <Link className="admin-secondary" href="/login">ورود به حساب مدیر</Link>
        </PageState>
      ) : report ? (
        <section className="admin-panel">
          <div className="admin-taxonomy-list">
            <article><strong>{report.userCount.toLocaleString("fa-IR")}</strong><p>کاربر ثبت‌شده</p></article>
            <article><strong>{report.orderCount.toLocaleString("fa-IR")}</strong><p>کل سفارش‌ها</p></article>
            <article><strong>{report.paidRevenueToman.toLocaleString("fa-IR")} تومان</strong><p>فروش پرداخت‌شده</p></article>
            <article><strong>{report.pendingOrderCount.toLocaleString("fa-IR")}</strong><p>سفارش در انتظار تأیید</p></article>
            <article><strong>{report.lowStockCount.toLocaleString("fa-IR")}</strong><p>کالاهای موجودی کم یا رزروشده</p></article>
          </div>
        </section>
      ) : <PageState kind="empty" title="هنوز گزارشی برای نمایش وجود ندارد" />}
    </main>
  );
}
