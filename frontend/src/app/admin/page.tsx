"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { adminDashboardSchema, type AdminDashboard } from "@khatoon/shared";
import { apiGet } from "@/lib/api";
import { formatNumber, orderStatusLabels, orderStatusTone, toman } from "@/lib/format";

const trendDateFormatter = new Intl.DateTimeFormat("fa-IR", { month: "short", day: "numeric", timeZone: "UTC" });
const orderDateFormatter = new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium" });

function formatTrendDate(date: string): string {
  return trendDateFormatter.format(new Date(`${date}T00:00:00Z`));
}

function getLoadError(cause: unknown): string {
  if (!(cause instanceof Error)) return "دریافت داشبورد ناموفق بود.";
  if (cause.message.includes("(401)")) return "برای دیدن داشبورد باید وارد حساب مدیر شوید.";
  if (cause.message.includes("(403)")) return "حساب شما مجوز مشاهدهٔ گزارش‌های مدیریتی را ندارد.";
  return cause.message;
}

export default function AdminDashboardPage() {
  const [dashboard, setDashboard] = useState<AdminDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiGet("/admin/reports/dashboard", adminDashboardSchema)
      .then((result) => {
        if (active) setDashboard(result);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setError(getLoadError(cause));
        setAccessDenied(cause instanceof Error && (cause.message.includes("(401)") || cause.message.includes("(403)")));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (!loading && accessDenied) {
    return (
      <main className="admin-page">
        <Link className="back-link" href="/account">← بازگشت به حساب کاربری</Link>
        <h1>داشبورد مدیریت</h1>
        <p className="form-error" role="alert">{error}</p>
      </main>
    );
  }

  const maxRevenue = dashboard ? Math.max(1, ...dashboard.salesTrend.map((point) => point.revenueToman)) : 1;
  const totalTrendRevenue = dashboard ? dashboard.salesTrend.reduce((sum, point) => sum + point.revenueToman, 0) : 0;
  const totalStatusCount = dashboard ? dashboard.orderStatuses.reduce((sum, item) => sum + item.count, 0) : 0;

  return (
    <main className="admin-page">
      <Link className="back-link" href="/account">← بازگشت به حساب کاربری</Link>
      <span className="eyebrow">مدیریت فروشگاه</span>
      <h1>داشبورد مدیریت</h1>
      <p>خلاصهٔ فروش، سفارش‌ها و کارهای در انتظار بررسی در یک نگاه.</p>

      {error && <p className="form-error" role="alert">{error}</p>}

      {loading ? <p role="status">در حال دریافت داشبورد…</p> : dashboard && (
        <>
          <section aria-label="شاخص‌های فروشگاه">
            <div className="dashboard-kpis">
              <article className="dashboard-kpi">
                <span className="dashboard-kpi__label">کاربر ثبت‌شده</span>
                <strong className="num">{formatNumber(dashboard.summary.userCount)}</strong>
                <Link href="/admin/users">مدیریت کاربران</Link>
              </article>
              <article className="dashboard-kpi">
                <span className="dashboard-kpi__label">کل سفارش‌ها</span>
                <strong className="num">{formatNumber(dashboard.summary.orderCount)}</strong>
                <Link href="/admin/orders">مدیریت سفارش‌ها</Link>
              </article>
              <article className="dashboard-kpi">
                <span className="dashboard-kpi__label">فروش پرداخت‌شده</span>
                <strong className="num">{toman(dashboard.summary.paidRevenueToman)}</strong>
                <small>مجموع سفارش‌های با پرداخت تأییدشده</small>
              </article>
              <article className="dashboard-kpi">
                <span className="dashboard-kpi__label">سفارش در انتظار تأیید</span>
                <strong className="num">{formatNumber(dashboard.summary.pendingOrderCount)}</strong>
                <Link href="/admin/orders">بررسی سفارش‌های جدید</Link>
              </article>
              <article className="dashboard-kpi">
                <span className="dashboard-kpi__label">نظرات در انتظار بررسی</span>
                <strong className="num">{formatNumber(dashboard.pendingReviewCount)}</strong>
                <Link href="/admin/reviews">بررسی نظرات</Link>
              </article>
              <article className="dashboard-kpi">
                <span className="dashboard-kpi__label">پرسش‌های در انتظار بررسی</span>
                <strong className="num">{formatNumber(dashboard.pendingQuestionCount)}</strong>
                <Link href="/admin/questions">بررسی پرسش‌ها</Link>
              </article>
              <article className="dashboard-kpi">
                <span className="dashboard-kpi__label">کالاهای موجودی کم</span>
                <strong className="num">{formatNumber(dashboard.summary.lowStockCount)}</strong>
                <Link href="/admin/catalog">بررسی موجودی کاتالوگ</Link>
              </article>
            </div>
          </section>

          <section className="admin-panel" aria-labelledby="sales-title">
            <h2 id="sales-title">فروش ۱۴ روز گذشته</h2>
            {totalTrendRevenue === 0 ? (
              <p className="muted">در ۱۴ روز گذشته فروش پرداخت‌شده‌ای ثبت نشده است؛ نمودار روزانه پس از اولین فروش تکمیل می‌شود.</p>
            ) : (
              <p className="muted">ارتفاع هر ستون نسبت به بیشترین فروش روزانه در همین بازه است. مبلغ‌ها به تومان و بر پایهٔ سفارش‌های پرداخت‌شده است.</p>
            )}
            <ol className="dashboard-trend" aria-label="نمودار فروش پرداخت‌شدهٔ روزانه در ۱۴ روز گذشته">
              {dashboard.salesTrend.map((point) => {
                const percent = point.revenueToman > 0 ? Math.max(4, Math.round((point.revenueToman / maxRevenue) * 100)) : 0;
                return (
                  <li
                    key={point.date}
                    className="dashboard-trend__item"
                    title={`${formatTrendDate(point.date)}: ${toman(point.revenueToman)}، ${formatNumber(point.orderCount)} سفارش`}
                  >
                    <span className="dashboard-trend__value">{formatNumber(point.revenueToman)}</span>
                    <span className="dashboard-trend__track" aria-hidden="true">
                      {percent > 0 && <span className="dashboard-trend__bar" style={{ height: `${percent}%` }} />}
                    </span>
                    <span className="dashboard-trend__label">{formatTrendDate(point.date)}</span>
                    <span className="visually-hidden">{`${formatNumber(point.orderCount)} سفارش`}</span>
                  </li>
                );
              })}
            </ol>
          </section>

          <section className="admin-panel" aria-labelledby="status-title">
            <h2 id="status-title">وضعیت سفارش‌ها</h2>
            {totalStatusCount === 0 ? (
              <p className="muted">هنوز سفارشی ثبت نشده است.</p>
            ) : (
              <ul className="dashboard-status-list">
                {dashboard.orderStatuses.map((item) => {
                  const percent = totalStatusCount > 0 ? Math.round((item.count / totalStatusCount) * 100) : 0;
                  const tone = orderStatusTone(item.status);
                  return (
                    <li key={item.status} className="dashboard-status-row">
                      <span className={`badge badge--${tone === "neutral" ? "plain" : tone}`}>
                        {orderStatusLabels[item.status] ?? item.status}
                      </span>
                      <span className="dashboard-status-row__track" aria-hidden="true">
                        <span className="dashboard-status-row__bar" style={{ width: `${percent}%` }} />
                      </span>
                      <b className="num">{formatNumber(item.count)}</b>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="admin-panel" aria-labelledby="recent-orders-title">
            <div className="dashboard-section-head">
              <h2 id="recent-orders-title">آخرین سفارش‌ها</h2>
              <Link className="link-arrow" href="/admin/orders">همهٔ سفارش‌ها</Link>
            </div>
            {dashboard.recentOrders.length === 0 ? (
              <p className="muted">هنوز سفارشی ثبت نشده است.</p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-products-table">
                  <thead>
                    <tr>
                      <th>شمارهٔ سفارش</th>
                      <th>مشتری</th>
                      <th>مبلغ</th>
                      <th>وضعیت</th>
                      <th>تاریخ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboard.recentOrders.map((order) => {
                      const tone = orderStatusTone(order.status);
                      return (
                        <tr key={order.id}>
                          <td><strong className="ltr">{order.orderNumber}</strong></td>
                          <td>{order.customerName ?? "—"}</td>
                          <td className="num">{toman(order.totalToman)}</td>
                          <td>
                            <span className={`badge badge--${tone === "neutral" ? "plain" : tone}`}>
                              {orderStatusLabels[order.status] ?? order.status}
                            </span>
                          </td>
                          <td>{orderDateFormatter.format(new Date(order.createdAt))}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}