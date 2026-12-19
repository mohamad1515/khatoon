"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { z } from "zod";
import { questionInputSchema, type ProductQuestionsResponse } from "@khatoon/shared";
import { apiRequest } from "@/lib/api";
import { formatNumber } from "@/lib/format";

const submittedQuestionSchema = z.object({ id: z.string(), status: z.string() });

type ProductQuestionsProps = {
  productSlug: string;
  productName: string;
  initialData: ProductQuestionsResponse;
  unavailable?: boolean;
};

export function ProductQuestions({ productSlug, productName, initialData, unavailable = false }: ProductQuestionsProps) {
  const { questions, summary } = initialData;
  const [question, setQuestion] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);

  async function submitQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setNeedsLogin(false);

    const parsed = questionInputSchema.safeParse({ question });
    if (!parsed.success) {
      setError(question.trim().length < 10
        ? "متن پرسش باید حداقل ۱۰ کاراکتر باشد."
        : "متن پرسش نباید بیشتر از ۱۰۰۰ کاراکتر باشد.");
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest(
        `/products/${encodeURIComponent(productSlug)}/questions`,
        "POST",
        submittedQuestionSchema,
        parsed.data,
      );
      setNotice("پرسش شما ثبت شد و پس از تأیید مدیریت در همین صفحه نمایش داده می‌شود.");
      setQuestion("");
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "ثبت پرسش ناموفق بود.";
      if (message.includes("(401)")) {
        setNeedsLogin(true);
        setError("برای ثبت پرسش ابتدا وارد حساب کاربری خود شوید.");
      } else {
        setError(message);
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (unavailable) {
    return <p className="alert alert--error" role="alert">دریافت پرسش‌های این محصول در حال حاضر ممکن نیست؛ لطفاً بعداً دوباره تلاش کنید.</p>;
  }

  return (
    <div className="qa">
      <div className="qa-summary">
        {summary.count > 0 ? (
          <p className="muted">
            {formatNumber(summary.count)} پرسش تأییدشده
            {summary.answeredCount > 0 && <> · {formatNumber(summary.answeredCount)} پاسخ از خاتون</>}
          </p>
        ) : (
          <p className="muted">هنوز پرسشی برای این محصول ثبت نشده است.</p>
        )}
      </div>

      {questions.length > 0 && (
        <ul className="qa-list">
          {questions.map((item) => (
            <li key={item.id} className="qa-item">
              <div className="qa-head">
                <strong>{item.authorName}</strong>
                <time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleDateString("fa-IR")}</time>
              </div>
              <p className="qa-question">{item.question}</p>
              {item.answer ? (
                <div className="qa-answer">
                  <div className="qa-answer-head">
                    <b>پاسخ خاتون</b>
                    {item.answeredAt && <time dateTime={item.answeredAt}>{new Date(item.answeredAt).toLocaleDateString("fa-IR")}</time>}
                  </div>
                  <p>{item.answer}</p>
                </div>
              ) : (
                <p className="muted qa-pending">هنوز پاسخی برای این پرسش ثبت نشده است.</p>
              )}
            </li>
          ))}
        </ul>
      )}

      <form className="qa-form" onSubmit={submitQuestion} noValidate>
        <h3>پرسش خود را بپرسید</h3>
        <p className="field-hint">پرسش شما دربارهٔ «{productName}» پس از تأیید مدیریت در همین صفحه نمایش داده می‌شود.</p>
        <div className="field">
          <label htmlFor={`question-text-${productSlug}`}>متن پرسش</label>
          <textarea
            id={`question-text-${productSlug}`}
            name="question"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            minLength={10}
            maxLength={1000}
            placeholder="مثلاً: این محصول چقدر تند است یا چطور نگهداری شود؟"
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
            {submitting ? "در حال ثبت…" : "ثبت پرسش"}
          </button>
        </div>
      </form>
    </div>
  );
}
