"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { z } from "zod";
import { adminQuestionsSchema, questionAnswerSchema, type AdminQuestion } from "@khatoon/shared";
import { apiGet, apiRequest } from "@/lib/api";

const statusResultSchema = z.object({ id: z.string(), status: z.enum(["pending", "approved", "rejected"]) });
const answerResultSchema = z.object({ id: z.string(), answer: z.string().nullable() });

const statusLabels: Record<AdminQuestion["status"], string> = {
  pending: "در انتظار بررسی",
  approved: "تأییدشده",
  rejected: "ردشده",
};
const statusBadge: Record<AdminQuestion["status"], string> = {
  pending: "badge--gold",
  approved: "badge--success",
  rejected: "badge--error",
};
const filterOptions: Array<{ value: "all" | AdminQuestion["status"]; label: string }> = [
  { value: "all", label: "همه" },
  { value: "pending", label: statusLabels.pending },
  { value: "approved", label: statusLabels.approved },
  { value: "rejected", label: statusLabels.rejected },
];

function getLoadError(cause: unknown): string {
  if (!(cause instanceof Error)) return "دریافت پرسش‌ها ناموفق بود.";
  if (cause.message.includes("(401)")) return "برای مدیریت پرسش‌ها باید وارد حساب مدیر شوید.";
  if (cause.message.includes("(403)")) return "حساب شما مجوز مشاهدهٔ پرسش‌های مدیریتی را ندارد.";
  return cause.message;
}

function toAnswerMap(questions: AdminQuestion[]): Record<string, string> {
  return Object.fromEntries(questions.map((item) => [item.id, item.answer ?? ""]));
}

export default function AdminQuestionsPage() {
  const [questions, setQuestions] = useState<AdminQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | AdminQuestion["status"]>("all");
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);
  const [savingId, setSavingId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadQuestions() {
    setNotice("");
    try {
      const nextQuestions = await apiGet("/admin/questions", adminQuestionsSchema);
      setQuestions(nextQuestions);
      setAnswers(toAnswerMap(nextQuestions));
    } catch (cause) {
      setError(getLoadError(cause));
      setAccessDenied(cause instanceof Error && (cause.message.includes("(401)") || cause.message.includes("(403)")));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    apiGet("/admin/questions", adminQuestionsSchema)
      .then((result) => {
        if (!active) return;
        setQuestions(result);
        setAnswers(toAnswerMap(result));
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

  const visibleQuestions = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return questions.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!term) return true;
      return item.productName.toLocaleLowerCase().includes(term)
        || item.authorName.toLocaleLowerCase().includes(term)
        || item.authorEmail.toLocaleLowerCase().includes(term)
        || item.question.toLocaleLowerCase().includes(term);
    });
  }, [questions, search, statusFilter]);

  async function moderate(question: AdminQuestion, status: "approved" | "rejected") {
    setSavingId(question.id);
    setError("");
    setNotice("");
    try {
      await apiRequest(
        `/admin/questions/${encodeURIComponent(question.id)}/status`,
        "PATCH",
        statusResultSchema,
        { status },
      );
      await loadQuestions();
      setNotice(`پرسش ${question.authorName} روی «${question.productName}» ${statusLabels[status]} شد.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تغییر وضعیت پرسش ناموفق بود.");
    } finally {
      setSavingId("");
    }
  }

  async function saveAnswer(question: AdminQuestion, draft: string) {
    setError("");
    setNotice("");
    const parsed = questionAnswerSchema.safeParse({ answer: draft });
    if (!parsed.success) {
      setError(draft.trim().length < 2 ? "متن پاسخ باید حداقل ۲ کاراکتر باشد." : "متن پاسخ نباید بیشتر از ۱۰۰۰ کاراکتر باشد.");
      return;
    }

    setSavingId(question.id);
    try {
      await apiRequest(
        `/admin/questions/${encodeURIComponent(question.id)}/answer`,
        "PATCH",
        answerResultSchema,
        parsed.data,
      );
      await loadQuestions();
      setNotice(`پاسخ پرسش ${question.authorName} روی «${question.productName}» ثبت شد.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "ثبت پاسخ ناموفق بود.");
    } finally {
      setSavingId("");
    }
  }

  if (!loading && accessDenied) {
    return (
      <main className="admin-page">
        <Link className="back-link" href="/account">← بازگشت به حساب کاربری</Link>
        <h1>مدیریت پرسش‌ها</h1>
        <p className="form-error" role="alert">{error}</p>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <Link className="back-link" href="/account">← بازگشت به حساب کاربری</Link>
      <span className="eyebrow">مدیریت فروشگاه</span>
      <h1>مدیریت پرسش‌ها</h1>
      <p>پرسش‌ها پس از تأیید شما در صفحهٔ محصول نمایش داده می‌شوند؛ پاسخ ثبت‌شده کنار پرسش تأییدشده برای مشتریان نمایش داده می‌شود.</p>

      {error && <p className="form-error" role="alert">{error}</p>}
      {notice && <p className="admin-notice" role="status">{notice}</p>}

      <section className="admin-panel">
        <div className="admin-list-head">
          <h2>پرسش‌های محصولات</h2>
          <label>
            جستجو
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="نام محصول، پرسشگر یا متن پرسش"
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

        {loading ? <p role="status">در حال دریافت پرسش‌ها…</p> : visibleQuestions.length === 0 ? (
          <p>{questions.length ? "پرسشی با این فیلتر پیدا نشد." : "هنوز پرسشی ثبت نشده است."}</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-products-table">
              <thead>
                <tr>
                  <th>محصول</th>
                  <th>پرسشگر</th>
                  <th>پرسش</th>
                  <th>وضعیت</th>
                  <th>پاسخ</th>
                  <th>تاریخ</th>
                  <th>عملیات</th>
                </tr>
              </thead>
              <tbody>
                {visibleQuestions.map((question) => (
                  <tr key={question.id}>
                    <td>
                      <strong>{question.productName}</strong>
                      <small>{question.productSlug}</small>
                    </td>
                    <td>
                      <strong>{question.authorName}</strong>
                      <small>{question.authorEmail}</small>
                    </td>
                    <td className="admin-review-comment">{question.question}</td>
                    <td><span className={`badge ${statusBadge[question.status]}`}>{statusLabels[question.status]}</span></td>
                    <td className="admin-question-answer">
                      <label>
                        <span className="visually-hidden">پاسخ به پرسش {question.authorName}</span>
                        <textarea
                          value={answers[question.id] ?? ""}
                          onChange={(event) => setAnswers((current) => ({ ...current, [question.id]: event.target.value }))}
                          minLength={2}
                          maxLength={1000}
                          rows={2}
                          placeholder={question.status === "rejected" ? "پرسش ردشده قابل پاسخ نیست" : "پاسخ خاتون به این پرسش"}
                          disabled={question.status === "rejected" || savingId === question.id}
                        />
                      </label>
                      <button
                        type="button"
                        className="admin-secondary"
                        disabled={question.status === "rejected" || savingId === question.id}
                        onClick={() => void saveAnswer(question, answers[question.id] ?? "")}
                      >
                        ثبت پاسخ
                      </button>
                    </td>
                    <td>{new Date(question.createdAt).toLocaleDateString("fa-IR")}</td>
                    <td>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="primary"
                          disabled={savingId === question.id || question.status === "approved"}
                          onClick={() => void moderate(question, "approved")}
                        >
                          تأیید
                        </button>
                        <button
                          type="button"
                          className="admin-danger"
                          disabled={savingId === question.id || question.status === "rejected"}
                          onClick={() => void moderate(question, "rejected")}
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
