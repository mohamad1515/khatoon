"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { z } from "zod";
import { reviewInputSchema, type ProductReviewsResponse } from "@khatoon/shared";
import { apiRequest } from "@/lib/api";
import { formatNumber } from "@/lib/format";

const submittedReviewSchema = z.object({ id: z.string(), status: z.string() });

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false" fill={filled ? "currentColor" : "none"}
      stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
      <path d="m12 3.6 2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8L12 3.6Z" />
    </svg>
  );
}

function Stars({ value, label }: { value: number; label?: string }) {
  return (
    <span className="review-stars" role="img" aria-label={label ?? `امتیاز ${formatNumber(value)} از ۵`}>
      {[1, 2, 3, 4, 5].map((star) => <StarIcon key={star} filled={star <= Math.round(value)} />)}
    </span>
  );
}

type ProductReviewsProps = {
  productSlug: string;
  productName: string;
  initialData: ProductReviewsResponse;
  unavailable?: boolean;
};

export function ProductReviews({ productSlug, productName, initialData, unavailable = false }: ProductReviewsProps) {
  const { reviews, summary } = initialData;
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setNeedsLogin(false);

    const parsed = reviewInputSchema.safeParse({ rating, comment });
    if (!parsed.success) {
      setError(rating < 1
        ? "برای ثبت نظر ابتدا امتیاز خود را انتخاب کنید."
        : "متن نظر باید حداقل ۱۰ کاراکتر باشد.");
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest(
        `/products/${encodeURIComponent(productSlug)}/reviews`,
        "POST",
        submittedReviewSchema,
        parsed.data,
      );
      setNotice("نظر شما ثبت شد و پس از تأیید مدیریت در همین صفحه نمایش داده می‌شود.");
      setRating(0);
      setComment("");
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "ثبت نظر ناموفق بود.";
      if (message.includes("(401)")) {
        setNeedsLogin(true);
        setError("برای ثبت نظر ابتدا وارد حساب کاربری خود شوید.");
      } else {
        setError(message);
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (unavailable) {
    return <p className="alert alert--error" role="alert">دریافت نظرات این محصول در حال حاضر ممکن نیست؛ لطفاً بعداً دوباره تلاش کنید.</p>;
  }

  return (
    <div className="reviews">
      <div className="reviews-summary">
        {summary.count > 0 && summary.averageRating !== null ? (
          <>
            <strong className="reviews-average">{summary.averageRating.toLocaleString("fa-IR", { maximumFractionDigits: 1 })}</strong>
            <div>
              <Stars value={summary.averageRating} label={`میانگین امتیاز ${summary.averageRating.toLocaleString("fa-IR", { maximumFractionDigits: 1 })} از ۵`} />
              <p className="muted">از {formatNumber(summary.count)} نظر ثبت‌شده</p>
            </div>
          </>
        ) : (
          <p className="muted">هنوز نظری برای این محصول ثبت نشده است.</p>
        )}
      </div>

      {reviews.length > 0 && (
        <ul className="review-list">
          {reviews.map((review) => (
            <li key={review.id} className="review-item">
              <div className="review-head">
                <div>
                  <strong>{review.authorName}</strong>
                  {review.verifiedPurchase && <span className="badge badge--success">خریدار محصول</span>}
                </div>
                <time dateTime={review.createdAt}>{new Date(review.createdAt).toLocaleDateString("fa-IR")}</time>
              </div>
              <Stars value={review.rating} label={`امتیاز ${formatNumber(review.rating)} از ۵`} />
              <p>{review.comment}</p>
            </li>
          ))}
        </ul>
      )}

      <form className="review-form" onSubmit={submitReview} noValidate>
        <h3>نظر خود را بنویسید</h3>
        <p className="field-hint">ثبت نظر برای خریداران «{productName}» ممکن است؛ نظر پس از تأیید مدیریت نمایش داده می‌شود.</p>
        <fieldset className="review-rating-field">
          <legend>امتیاز شما</legend>
          <div className="review-rating-options">
            {[5, 4, 3, 2, 1].map((value) => (
              <label key={value} className={rating === value ? "is-selected" : undefined}>
                <input
                  type="radio"
                  name={`review-rating-${productSlug}`}
                  value={value}
                  checked={rating === value}
                  onChange={() => setRating(value)}
                />
                <StarIcon filled={rating >= value} />
                <span>{formatNumber(value)}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="field">
          <label htmlFor={`review-comment-${productSlug}`}>متن نظر</label>
          <textarea
            id={`review-comment-${productSlug}`}
            name="comment"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            minLength={10}
            maxLength={1000}
            placeholder="تجربه‌تان از طعم، کیفیت و بسته‌بندی این محصول را بنویسید."
          />
        </div>
        {error && (
          <p className="form-error" role="alert">
            {error}
            {needsLogin && <> <Link href={`/login?next=/products/${encodeURIComponent(productSlug)}`}>ورود به حساب</Link></>}
          </p>
        )}
        {notice && <p className="admin-notice" role="status">{notice}</p>}
        <div>
          <button className="btn" type="submit" disabled={submitting}>
            {submitting ? "در حال ثبت…" : "ثبت نظر"}
          </button>
        </div>
      </form>
    </div>
  );
}
