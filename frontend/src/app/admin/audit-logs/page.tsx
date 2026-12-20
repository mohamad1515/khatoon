"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { auditLogsResponseSchema, type AuditLogsResponse } from "@khatoon/shared";
import { apiGet } from "@/lib/api";
import { formatNumber } from "@/lib/format";

const PAGE_SIZE = 25;

const actionLabels: Record<string, string> = {
  "user.roles.update": "تغییر نقش کاربر",
  "coupon.create": "ایجاد کوپن",
  "coupon.update": "به‌روزرسانی کوپن",
  "settings.update": "به‌روزرسانی تنظیمات فروشگاه",
  "banner.create": "ایجاد بنر",
  "banner.update": "به‌روزرسانی بنر",
  "banner.delete": "حذف بنر",
  "order.status.update": "تغییر وضعیت سفارش",
  "product.create": "ایجاد محصول",
  "product.update": "به‌روزرسانی محصول",
  "product.delete": "حذف محصول",
  "category.create": "ایجاد دسته",
  "category.update": "به‌روزرسانی دسته",
  "category.delete": "حذف دسته",
  "subcategory.create": "ایجاد زیردسته",
  "subcategory.update": "به‌روزرسانی زیردسته",
  "subcategory.delete": "حذف زیردسته",
  "review.status.update": "بررسی نظر",
  "question.status.update": "بررسی پرسش",
  "question.answer": "پاسخ به پرسش",
};

const entityLabels: Record<string, string> = {
  user: "کاربر",
  coupon: "کوپن",
  settings: "تنظیمات فروشگاه",
  banner: "بنر کمپین",
  order: "سفارش",
  product: "محصول",
  category: "دسته",
  subcategory: "زیردسته",
  review: "نظر",
  question: "پرسش",
};

const dateTimeFormatter = new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium", timeStyle: "short" });

function getLoadError(cause: unknown): string {
  if (!(cause instanceof Error)) return "دریافت گزارش تغییرات ناموفق بود.";
  if (cause.message.includes("(401)")) return "برای دیدن گزارش تغییرات باید وارد حساب مدیر شوید.";
  if (cause.message.includes("(403)")) return "حساب شما مجوز مشاهدهٔ گزارش تغییرات مدیریتی را ندارد.";
  return cause.message;
}

export default function AdminAuditLogsPage() {
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<AuditLogsResponse | null>(null);
  const [settledPage, setSettledPage] = useState(0);
  const [accessDenied, setAccessDenied] = useState(false);
  const [error, setError] = useState("");
  const loading = settledPage !== page;

  useEffect(() => {
    let active = true;
    apiGet(`/admin/audit-logs?page=${page}&limit=${PAGE_SIZE}`, auditLogsResponseSchema)
      .then((next) => {
        if (!active) return;
        setResult(next);
        setError("");
        setAccessDenied(false);
        setSettledPage(page);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setResult(null);
        setError(getLoadError(cause));
        setAccessDenied(cause instanceof Error && (cause.message.includes("(401)") || cause.message.includes("(403)")));
        setSettledPage(page);
      });

    return () => {
      active = false;
    };
  }, [page]);

  const totalPages = result ? Math.max(1, Math.ceil(result.total / result.limit)) : 1;
  function goToPage(nextPage: number) {
    setError("");
    setPage(nextPage);
  }

  if (!loading && accessDenied) {
    return (
      <main className="admin-page">
        <Link className="back-link" href="/account">← بازگشت به حساب کاربری</Link>
        <h1>گزارش تغییرات</h1>
        <p className="form-error" role="alert">{error}</p>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <Link className="back-link" href="/account">← بازگشت به حساب کاربری</Link>
      <span className="eyebrow">مدیریت فروشگاه</span>
      <h1>گزارش تغییرات</h1>
      <p>عملیات حساس مدیریتی مانند تغییر نقش کاربران، کوپن‌ها، وضعیت سفارش‌ها، کاتالوگ و بررسی نظرات و پرسش‌ها اینجا ثبت و نمایش داده می‌شود.</p>

      {error && <p className="form-error" role="alert">{error}</p>}

      <section className="admin-panel">
        <div className="admin-list-head">
          <h2>رویدادهای ثبت‌شده</h2>
          {!loading && result && <span className="muted">{formatNumber(result.total)} رویداد</span>}
        </div>

        {loading ? <p role="status">در حال دریافت گزارش تغییرات…</p> : !result ? null : result.logs.length === 0 ? (
          <p>هنوز عملیات مدیریتی قابل ثبتی انجام نشده است.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-products-table">
              <thead>
                <tr>
                  <th>زمان</th>
                  <th>کاربر</th>
                  <th>عملیات</th>
                  <th>موجودیت</th>
                  <th>شرح</th>
                </tr>
              </thead>
              <tbody>
                {result.logs.map((log) => (
                  <tr key={log.id}>
                    <td className="num">{dateTimeFormatter.format(new Date(log.createdAt))}</td>
                    <td>
                      <strong>{log.actorName}</strong>
                      <small className="ltr">{log.actorEmail}</small>
                    </td>
                    <td><span className="badge badge--plain">{actionLabels[log.action] ?? log.action}</span></td>
                    <td>
                      {entityLabels[log.entityType] ?? log.entityType}
                      {log.entityId && <small className="ltr">{log.entityId}</small>}
                    </td>
                    <td className="admin-review-comment">{log.summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && result && totalPages > 1 && (
          <nav className="admin-pagination" aria-label="صفحه‌بندی گزارش تغییرات">
            <button
              type="button"
              className="admin-secondary"
              disabled={page <= 1}
              onClick={() => goToPage(Math.max(1, page - 1))}
            >
              صفحهٔ قبل
            </button>
            <span>صفحهٔ {formatNumber(page)} از {formatNumber(totalPages)}</span>
            <button
              type="button"
              className="admin-secondary"
              disabled={page >= totalPages}
              onClick={() => goToPage(Math.min(totalPages, page + 1))}
            >
              صفحهٔ بعد
            </button>
          </nav>
        )}
      </section>
    </main>
  );
}