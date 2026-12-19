"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { z } from "zod";
import { adminReviewsSchema, type AdminReview } from "@khatoon/shared";
import { apiGet, apiRequest } from "@/lib/api";
import { formatNumber } from "@/lib/format";

const updateResultSchema = z.object({ id: z.string(), status: z.enum(["pending", "approved", "rejected"]) });

const statusLabels: Record<AdminReview["status"], string> = {
  pending: "در انتظار بررسی",
  approved: "تأییدشده",
  rejected: "ردشده",
};
const statusBadge: Record<AdminReview["status"], string> = {
  pending: "badge--gold",
  approved: "badge--success",
  rejected: "badge--error",
};
const filterOptions: Array<{ value: "all" | AdminReview["status"]; label: string }> = [
  { value: "all", label: "همه" },
  { value: "pending", label: statusLabels.pending },
  { value: "approved", label: statusLabels.approved },
  { value: "rejected", label: statusLabels.rejected },
];

function getLoadError(cause: unknown): string {
  if (!(cause instanceof Error)) return "دریافت نظرات ناموفق بود.";
  if (cause.message.includes("(401)")) return "برای مدیریت نظرات باید وارد حساب مدیر شوید.";
  if (cause.message.includes("(403)")) return "حساب شما مجوز مشاهدهٔ نظرات مدیریتی را ندارد.";
  return cause.message;
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | AdminReview["status"]>("all");
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);
  const [savingId, setSavingId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadReviews() {
    setLoading(true);
    try {
      setReviews(await apiGet("/admin/reviews", adminReviewsSchema));
    } catch (cause) {
      setError(getLoadError(cause));
      setAccessDenied(cause instanceof Error && (cause.message.includes("(401)") || cause.message.includes("(403)")));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    apiGet("/admin/reviews", adminReviewsSchema)
      .then((result) => {
        if (active) setReviews(result);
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

  const visibleReviews = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return reviews.filter((review) => {
      if (statusFilter !== "all" && review.status !== statusFilter) return false;
      if (!term) return true;
      return review.productName.toLocaleLowerCase().includes(term)
        || review.authorName.toLocaleLowerCase().includes(term)
        || review.authorEmail.toLocaleLowerCase().includes(term)
        || review.comment.toLocaleLowerCase().includes(term);
    });
  }, [reviews, search, statusFilter]);

  async function moderate(review: AdminReview, status: "approved" | "rejected") {
    setSavingId(review.id);
    setError("");
    setNotice("");
    try {
      await apiRequest(
        `/admin/reviews/${encodeURIComponent(review.id)}/status`,
        "PATCH",
        updateResultSchema,
        { status },
      );
      setNotice(`نظر ${review.authorName} روی «${review.productName}» ${statusLabels[status]} شد.`);
      await loadReviews();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تغییر وضعیت نظر ناموفق بود.");
    } finally {
      setSavingId("");
    }
  }

  if (!loading && accessDenied) {
    return (
      <main className="admin-page">
        <Link className="back-link" href="/account">← بازگشت به حساب کاربری</Link>
        <h1>مدیریت نظرات</h1>
        <p className="form-error" role="alert">{error}</p>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <Link className="back-link" href="/account">← بازگشت به حساب کاربری</Link>
      <span className="eyebrow">مدیریت فروشگاه</span>
      <h1>مدیریت نظرات</h1>
      <p>نظرها پس از بررسی و تأیید شما در صفحهٔ محصول نمایش داده می‌شوند؛ رد کردن نظر آن را از ویترین حذف می‌کند.</p>

      {error && <p className="form-error" role="alert">{error}</p>}
      {notice && <p className="admin-notice" role="status">{notice}</p>}

      <section className="admin-panel">
        <div className="admin-list-head">
          <h2>نظرات محصولات</h2>
          <label>
            جستجو
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="نام محصول، نویسنده یا متن نظر"
            />
          </label>
          <div className="admin-row-actions" role="group" aria-label="فیلتر وضعیت">
            {filterOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                className={statusFilter === option.value ? "primary" : "admin-secondary"}
                aria-pressed={statusFilter === option.value}
                onClick={() => setStatusFilter(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? <p role="status">در حال دریافت نظرات…</p> : visibleReviews.length === 0 ? (
          <p>{reviews.length ? "نظری با این فیلتر پیدا نشد." : "هنوز نظری ثبت نشده است."}</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-products-table">
              <thead>
                <tr>
                  <th>محصول</th>
                  <th>نویسنده</th>
                  <th>امتیاز</th>
                  <th>متن نظر</th>
                  <th>وضعیت</th>
                  <th>تاریخ</th>
                  <th>عملیات</th>
                </tr>
              </thead>
              <tbody>
                {visibleReviews.map((review) => (
                  <tr key={review.id}>
                    <td>
                      <strong>{review.productName}</strong>
                      <small>{review.productSlug}</small>
                    </td>
                    <td>
                      <strong>{review.authorName}</strong>
                      <small>{review.authorEmail}</small>
                      {review.verifiedPurchase && <span className="badge badge--success">خریدار</span>}
                    </td>
                    <td>{formatNumber(review.rating)} از ۵</td>
                    <td className="admin-review-comment">{review.comment}</td>
                    <td><span className={`badge ${statusBadge[review.status]}`}>{statusLabels[review.status]}</span></td>
                    <td>{new Date(review.createdAt).toLocaleDateString("fa-IR")}</td>
                    <td>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="primary"
                          disabled={savingId === review.id || review.status === "approved"}
                          onClick={() => void moderate(review, "approved")}
                        >
                          تأیید
                        </button>
                        <button
                          type="button"
                          className="admin-danger"
                          disabled={savingId === review.id || review.status === "rejected"}
                          onClick={() => void moderate(review, "rejected")}
                        >
                          رد
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
